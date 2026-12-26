export default function Loading({ label = "Loading…" }: { label?: string }) {
  return <p role="status" className="py-16 text-center text-ink/70">{label}</p>;
}
