/** The title of a section, with the socket that its cable plugs into. */
export function SectionHeading({ id, title }: { id: string; title: string | readonly string[] }) {
  const lines = typeof title === "string" ? [title] : title;
  return (
    <div className="section-heading" data-port>
      <span className="plug" aria-hidden="true" />
      <h2 id={id} className="section-title">
        {lines.map((line) => (
          <span key={line}>{line} </span>
        ))}
      </h2>
    </div>
  );
}
