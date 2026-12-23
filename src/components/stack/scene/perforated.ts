import {
  Color,
  DoubleSide,
  MeshStandardMaterial,
  Vector2,
  type Texture,
  type WebGLProgramParametersWithUniforms,
} from "three";

export type PerforatedOptions = {
  width: number;
  height: number;
  margin: number;
  pitch: number;
  color: string;
  /** Light and dark map that sets each hole's size. Without one, every hole is the same. */
  portrait?: Texture;
  /** Hole radius as a share of the pitch when there is no portrait. */
  hole?: number;
};

/**
 * Perforated sheet steel, drawn entirely in the fragment shader.
 *
 * Holes sit on a hexagonal grid. A dark part of the portrait makes a large hole and a light
 * part makes a small one, exactly like the dots in a printed newspaper photograph. The sheet
 * has thickness, so the inside edge of each hole shows as the rack turns.
 *
 * Raising `dissolved` from 0 to 1 enlarges the holes until no metal is left, which is how the
 * case disappears.
 */
export class PerforatedMaterial extends MeshStandardMaterial {
  private readonly grow = { value: 0 };

  constructor(options: PerforatedOptions) {
    super({
      color: new Color(options.color),
      roughness: 0.5,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
      // A flat sheet has nothing behind itself to blend, so drawing it twice would be wasted.
      forceSinglePass: true,
    });
    this.onBeforeCompile = (shader) => perforate(shader, options, this.grow);
    // Sheets with and without a portrait compile to different programs.
    this.customProgramCacheKey = () => (options.portrait ? "perforated-portrait" : "perforated-plain");
  }

  set dissolved(share: number) {
    this.grow.value = share;
  }
}

function perforate(shader: WebGLProgramParametersWithUniforms, options: PerforatedOptions, grow: { value: number }) {
  const { width, height, margin, pitch, portrait, hole = 0.3 } = options;
  shader.uniforms.uGrow = grow;
  shader.uniforms.uSize = { value: new Vector2(width, height) };
  shader.uniforms.uMargin = { value: margin };
  shader.uniforms.uPitch = { value: pitch };
  shader.uniforms.uHole = { value: hole };
  if (portrait) shader.uniforms.uPortrait = { value: portrait };

  shader.vertexShader = shader.vertexShader
    .replace(
      "#include <common>",
      /* glsl */ `
      #include <common>
      varying vec2 vSheet;
      varying vec3 vSheetView;
      `,
    )
    .replace(
      "#include <begin_vertex>",
      /* glsl */ `
      #include <begin_vertex>
      vSheet = position.xy;
      vSheetView = position - (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
      `,
    );

  shader.fragmentShader = shader.fragmentShader
    .replace(
      "#include <common>",
      /* glsl */ `
      #include <common>
      uniform vec2 uSize;
      uniform float uMargin;
      uniform float uPitch;
      uniform float uHole;
      uniform float uGrow;
      ${portrait ? "uniform sampler2D uPortrait;" : ""}
      varying vec2 vSheet;
      varying vec3 vSheetView;

      // Centre of the nearest hole on a hexagonal grid.
      vec2 nearestHole(vec2 p) {
        vec2 cell = vec2(uPitch, uPitch * 1.7320508);
        vec2 a = (floor(p / cell) + 0.5) * cell;
        vec2 b = floor(p / cell + 0.5) * cell;
        return distance(p, a) < distance(p, b) ? a : b;
      }

      float holeRadius(vec2 centre) {
        vec2 inner = uSize - 2.0 * uMargin;
        vec2 limit = inner * 0.5 - uPitch * 0.3;
        float inside = step(abs(centre.x), limit.x) * step(abs(centre.y), limit.y);
        float size = uHole;
        ${
          portrait
            ? /* glsl */ `
        float light = textureLod(uPortrait, centre / inner + 0.5, 0.0).r;
        size = 0.09 + 0.4 * sqrt(1.0 - pow(light, 0.82));`
            : ""
        }
        float order = 0.55 * (centre.y / uSize.y + 0.5) + 0.45 * rand(floor(centre / uPitch));
        float grown = smoothstep(0.0, 1.0, uGrow * 2.0 - order);
        return uPitch * mix(size * inside, 0.64, grown);
      }
      `,
    )
    .replace(
      "#include <color_fragment>",
      /* glsl */ `
      #include <color_fragment>
      {
        vec2 centre = nearestHole(vSheet);
        float radius = holeRadius(centre);
        // Width of one screen pixel on the sheet, used to keep hole edges smooth.
        float pixel = 0.75 * max(length(dFdx(vSheet)), length(dFdy(vSheet)));
        float metal = smoothstep(radius - pixel, radius + pixel, distance(vSheet, centre));
        // Where this line of sight leaves the back of the sheet.
        vec2 exit = vSheet + vSheetView.xy / max(0.2, abs(vSheetView.z)) * uPitch * 0.55;
        float clear = (1.0 - metal) * (1.0 - smoothstep(radius - pixel, radius + pixel, distance(exit, centre)));
        // From far away, fall back to the average of metal and hole so that nothing shimmers.
        float average = 1.0 - clamp(3.6276 * radius * radius / (uPitch * uPitch), 0.0, 1.0);
        float far = smoothstep(0.32, 0.7, pixel / uPitch);
        float sheetAlpha = mix(1.0 - clear, average, far);
        if (sheetAlpha < 0.004) discard;
        diffuseColor.rgb *= mix(0.32, 1.0, mix(metal, 1.0, far));
        diffuseColor.a *= sheetAlpha;
      }
      `,
    );
}
