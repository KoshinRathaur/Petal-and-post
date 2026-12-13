import './FloatingPetals.css';

// A handful of petals drifting down behind the hero. Pure CSS animation,
// and switched off entirely for people who prefer reduced motion.
const PETALS = [
  { left: '6%', delay: 0, duration: 17, size: 14, color: '#E8B4B8' },
  { left: '18%', delay: 6, duration: 21, size: 10, color: '#C4D0EE' },
  { left: '34%', delay: 11, duration: 19, size: 12, color: '#F4C7D1' },
  { left: '52%', delay: 3, duration: 23, size: 9, color: '#E8D79A' },
  { left: '68%', delay: 9, duration: 18, size: 13, color: '#E8B4B8' },
  { left: '82%', delay: 14, duration: 22, size: 11, color: '#D9CDEC' },
  { left: '93%', delay: 5, duration: 20, size: 10, color: '#F4C7D1' },
];

export default function FloatingPetals() {
  return (
    <div className="petals" aria-hidden="true">
      {PETALS.map((p, i) => (
        <span
          key={i}
          className="petals__petal"
          style={{
            left: p.left,
            width: p.size,
            height: p.size * 1.35,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
