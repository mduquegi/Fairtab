export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Halos calidos difusos estilo iluminacion de estudio */}
      <div className="absolute -top-36 left-1/2 h-[460px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(212,163,115,0.10),transparent_68%)] blur-2xl" />
      <div className="absolute right-[-10%] bottom-[-12%] h-[380px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(107,175,141,0.055),transparent_70%)] blur-2xl" />

      {/* Reticula arquitectonica sutil en la parte superior */}
      <div className="architectural-grid absolute inset-0" />
    </div>
  );
}
