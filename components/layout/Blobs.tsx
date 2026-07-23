export function Blobs() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-primary/20 blur-[120px] animate-blob" />
      <div className="absolute right-0 top-40 h-96 w-96 rounded-full bg-accent/20 blur-[120px] animate-blob [animation-delay:3s]" />
      <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-fuchsia-500/10 blur-[120px] animate-blob [animation-delay:6s]" />
    </div>
  );
}
