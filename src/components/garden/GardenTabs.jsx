import { NavLink } from 'react-router-dom';
import './GardenTabs.css';

// "The Garden" has two sides: every flower and its meaning, and your own garden.
export default function GardenTabs() {
  return (
    <nav className="garden-tabs" aria-label="Garden">
      <NavLink to="/garden" end className="garden-tabs__link">
        Flowers and meanings
      </NavLink>
      <NavLink to="/garden/mine" className="garden-tabs__link">
        My Forever Garden
      </NavLink>
    </nav>
  );
}
