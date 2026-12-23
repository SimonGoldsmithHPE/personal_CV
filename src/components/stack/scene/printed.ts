import { CanvasTexture, SRGBColorSpace } from "three";
import { METAL } from "../palette";

/** The family name that next/font gave Archivo, so the lids match the page's typography. */
function siteFont(): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim();
  return value || "sans-serif";
}

function draw(context: CanvasRenderingContext2D, text: string) {
  const { width, height } = context.canvas;
  context.clearRect(0, 0, width, height);
  context.fillStyle = METAL.ink;
  context.textAlign = "left";
  context.textBaseline = "alphabetic";
  let size = height * 1.32;
  const setFont = () => {
    context.font = `750 expanded ${size}px ${siteFont()}`;
  };
  setFont();
  size *= Math.min(1, (width * 0.985) / context.measureText(text).width);
  setFont();
  const box = context.measureText(text);
  const inkHeight = box.actualBoundingBoxAscent + box.actualBoundingBoxDescent;
  context.fillText(text, box.actualBoundingBoxLeft, (height + inkHeight) / 2 - box.actualBoundingBoxDescent);
}

/** A year, printed large. Draws at once, then again when the web font has loaded. */
export function createPrintedYear(text: string, aspect: number, onChange: () => void): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = Math.round(1024 / aspect);
  const context = canvas.getContext("2d")!;
  draw(context, text);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  document.fonts
    .load(`750 expanded 100px ${siteFont()}`, text)
    .then(() => {
      draw(context, text);
      texture.needsUpdate = true;
      onChange();
    })
    .catch(() => {
      // The fallback font drawn above is still readable, so there is nothing to repair.
    });
  return texture;
}
