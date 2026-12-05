export function OceanAuroraBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none"
      style={{
        backgroundColor: '#050914',
        backgroundImage: [
          'radial-gradient(circle 680px at 14% 12%, rgba(6, 182, 212, 0.20), transparent 70%)',
          'radial-gradient(circle 720px at 88% 18%, rgba(139, 92, 246, 0.18), transparent 70%)',
          'radial-gradient(circle 640px at 50% 92%, rgba(37, 99, 235, 0.15), transparent 72%)',
        ].join(', '),
      }}
    />
  );
}
