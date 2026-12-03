export default function CosmicBackdrop() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* Star-dust texture */}
      <div className="absolute inset-0 star-dust opacity-70" />

      {/* Drifting cosmic purple & crimson fog */}
      <div
        className="absolute -top-40 -left-32 w-[560px] h-[560px] rounded-full blur-[120px] animate-fog"
        style={{ background: 'radial-gradient(circle, rgba(112, 34, 150, 0.24), transparent 70%)' }}
      />
      <div
        className="absolute top-1/3 -right-40 w-[520px] h-[520px] rounded-full blur-[130px] animate-fog"
        style={{
          animationDelay: '-8s',
          background: 'radial-gradient(circle, rgba(179, 18, 45, 0.16), transparent 70%)',
        }}
      />
      <div
        className="absolute -bottom-32 left-1/3 w-[480px] h-[480px] rounded-full blur-[130px]"
        style={{ background: 'radial-gradient(circle, rgba(159, 232, 224, 0.08), transparent 70%)' }}
      />

      {/* Subtle cinema film grain */}
      <div className="absolute inset-0 film-grain opacity-50 mix-blend-overlay" />
    </div>
  );
}
