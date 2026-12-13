import './HowItWorks.css';

// These really are steps in order, so they get numbers.
export const STEPS = [
  { title: 'Arrange', text: 'Pick stems from the garden and place them by hand, or start from a ready-made bouquet.' },
  { title: 'Write', text: 'Choose your paper and handwriting, then say what you have been meaning to say.' },
  { title: 'Send', text: 'Post it to someone on Petal & Post, or share a private link. You can stay anonymous.' },
  { title: 'Keep', text: 'They open the envelope, read your letter, and plant the bouquet in their garden for good.' },
];

export default function HowItWorks() {
  return (
    <section className="route container" aria-labelledby="route-title">
      <div className="section-head">
        <h2 id="route-title">From your hands to theirs</h2>
      </div>
      <ol className="route__list">
        {STEPS.map((step, i) => (
          <li key={step.title} className="route__stop">
            <span className="route__num" aria-hidden="true">
              {i + 1}
            </span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
