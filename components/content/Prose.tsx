export function Prose({ children }: { children: React.ReactNode }) {
  return <div className="prose-academy">{children}</div>;
}

export function Section({
  id,
  title,
  children,
}: {
  id?: string;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="prose-academy">
      {title && <h2 id={id}>{title}</h2>}
      {children}
    </section>
  );
}
