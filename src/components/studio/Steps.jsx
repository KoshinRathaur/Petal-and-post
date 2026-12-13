import { NavLink } from 'react-router-dom';

// Arrange → Write → Send. These are real steps in order, so they're numbered.
export default function Steps() {
  return (
    <ol className="steps" aria-label="Making a bouquet">
      <li>
        <NavLink to="/create" end className="steps__link">
          <span className="steps__num">1</span> Arrange
        </NavLink>
      </li>
      <li>
        <NavLink to="/create/letter" className="steps__link">
          <span className="steps__num">2</span> Write
        </NavLink>
      </li>
      <li>
        <NavLink to="/create/send" className="steps__link">
          <span className="steps__num">3</span> Send
        </NavLink>
      </li>
    </ol>
  );
}
