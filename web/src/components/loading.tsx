export function Loading({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="text-muted">
      {children}
    </p>
  );
}
