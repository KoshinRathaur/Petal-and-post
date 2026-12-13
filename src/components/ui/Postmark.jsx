// A round postmark with today's date, like the ink stamp on a real letter.
export default function Postmark({ date = new Date(), className }) {
  const day = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  const year = date.getFullYear();
  return (
    <svg viewBox="0 0 220 110" className={className} aria-hidden="true">
      <defs>
        <path id="pm-arc" d="M 22 55 A 33 33 0 1 1 88 55 A 33 33 0 1 1 22 55" />
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth="1.4">
        <circle cx="55" cy="55" r="46" />
        <circle cx="55" cy="55" r="27" />
        {[38, 50, 62, 74].map((y) => (
          <path key={y} d={`M 104 ${y} c 12 -7 24 7 36 0 s 24 -7 36 0 s 24 7 36 0`} />
        ))}
      </g>
      <text fill="currentColor" fontFamily="var(--font-ui)" fontSize="10" letterSpacing="2">
        <textPath href="#pm-arc" startOffset="2%">
          petal and post · sent with care ·
        </textPath>
      </text>
      <text x="55" y="53" textAnchor="middle" fill="currentColor" fontFamily="var(--font-display)" fontStyle="italic" fontSize="13">
        {day}
      </text>
      <text x="55" y="67" textAnchor="middle" fill="currentColor" fontFamily="var(--font-ui)" fontSize="9" letterSpacing="1">
        {year}
      </text>
    </svg>
  );
}
