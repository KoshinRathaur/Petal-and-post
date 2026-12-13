// The little wax seal used in the logo (and later on envelopes).
export default function WaxSeal({ size = 40, color = '#C98A92', shade = '#A8646D' }) {
  const petal = 'M0 0 C -6 -4 -6 -12 0 -13 C 6 -12 6 -4 0 0Z';
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M32 3 C 44 2 52 8 57 16 C 63 25 62 36 58 45 C 53 56 43 62 31 61 C 19 60 9 54 5 43 C 1 32 3 20 10 12 C 15 6 23 3 32 3Z"
        fill={color}
      />
      <circle cx="32" cy="32" r="20" fill="none" stroke={shade} strokeWidth="2" />
      <g fill="#F7F8F4" transform="translate(32 32)">
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} d={petal} transform={`rotate(${a})`} />
        ))}
      </g>
      <circle cx="32" cy="32" r="3" fill={shade} />
    </svg>
  );
}
