// src/components/DualSpinner.jsx
export default function DualSpinner({
  size = 40,
  thickness = 3,
  color = "#1e3a8a",
  secondaryColor = "#60a5fa",
  className = "",
  label = "Loading",
}) {
  return (
    <span
      role="status"
      aria-label={label}
      className={`relative inline-block ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Outer ring — clockwise */}
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full border-solid animate-spin-cw motion-reduce:animate-spin-cw-slow"
        style={{
          borderWidth: thickness,
          borderColor: `${color} transparent ${color} transparent`,
        }}
      />

      {/* Inner ring — counter-clockwise */}
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 rounded-full border-solid animate-spin-ccw motion-reduce:animate-spin-ccw-slow"
        style={{
          width: size * 0.65,
          height: size * 0.65,
          borderWidth: Math.max(1, thickness - 1),
          borderColor: `${secondaryColor} transparent ${secondaryColor} transparent`,
          marginLeft: -(size * 0.65) / 2,
          marginTop: -(size * 0.65) / 2,
        }}
      />

      <span className="sr-only">{label}…</span>
    </span>
  );
}
