export function PageGlow() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-0"
      style={{
        backgroundImage: `radial-gradient(ellipse 80% 50% at 50% 0%, rgba(194, 65, 12, 0.06) 0%, rgba(29, 78, 216, 0.03) 40%, transparent 70%)`,
        opacity: 1,
        mixBlendMode: 'multiply',
      }}
    />
  )
}
