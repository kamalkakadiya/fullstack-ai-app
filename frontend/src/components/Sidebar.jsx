import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Home Overview', badge: 'Exp 5–10' },
  { to: '/dashboard', label: 'Performance Charts', badge: 'Exp 7' },
  { to: '/sentiment', label: 'Sentiment & Voice', badge: 'Exp 6 & 9' },
  { to: '/classify', label: 'Image Classifier', badge: 'Exp 8' },
  { to: '/history', label: 'MongoDB History', badge: 'CRUD' },
];

function Sidebar({ isOpen, onClose }) {
  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-section-label">Workspace Modules</div>
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <span>{item.label}</span>
            <span className="nav-badge">{item.badge}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <p className="sidebar-tip">
          Request Cycle:
          <br />
          React UI → Axios → Flask API → MongoDB
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
