function Navbar({ apiStatus, dbMode, onToggleMenu }) {
  const isOnline = apiStatus === 'ok';
  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="menu-toggle"
          onClick={onToggleMenu}
          aria-label="Toggle navigation menu"
        >
          ☰
        </button>
        <div>
          <span className="brand-title">Intelligent Web Dashboard</span>
          <span className="brand-sub">React + Flask + MongoDB (Experiments 5–12)</span>
        </div>
      </div>
      <div className="navbar-right">
        <span className={`status-pill ${isOnline ? 'online' : 'offline'}`}>
          <span className="status-dot" />
          API: {isOnline ? 'Connected' : 'Offline'}
        </span>
        {dbMode && (
          <span className="status-pill neutral">
            DB: {dbMode}
          </span>
        )}
      </div>
    </header>
  );
}

export default Navbar;
