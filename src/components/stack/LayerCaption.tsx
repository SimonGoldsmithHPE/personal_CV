import type { CSSProperties } from "react";
import type { Layer } from "@/content/site";

/** One stage of the career. A cable in the layer's colour plugs in beside its title. */
export function LayerCaption({ layer }: { layer: Layer }) {
  const headingId = `${layer.id}-title`;
  return (
    <section className="caption" aria-labelledby={headingId} id={layer.id}>
      <article
        className="layer"
        data-layer={layer.id}
        style={{ "--fibre": `var(--color-fibre-${layer.id})` } as CSSProperties}
      >
        <div className="layer-heading">
          <span className="plug" aria-hidden="true" />
          <h2 id={headingId} className="layer-title">
            {layer.title.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </h2>
        </div>
        <p className="layer-period">{layer.period}</p>
        <div className="layer-text">
          <p className="layer-summary">{layer.summary}</p>
          {layer.highlights.length > 0 ? (
            <ul className="layer-highlights">
              {layer.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          ) : null}
          <dl className="layer-roles">
            {layer.roles.map((role) => (
              <div key={`${role.title}-${role.period}`}>
                <dt>{role.title}</dt>
                <dd>
                  {role.employer}, <span>{role.period}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </article>
    </section>
  );
}
