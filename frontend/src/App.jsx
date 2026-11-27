import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Sentiment from './pages/Sentiment';
import ImageClassifier from './pages/ImageClassifier';
import History from './pages/History';
import { getHealth } from './services/api';
import './App.css';

function App() {
  const [apiStatus, setApiStatus] = useState('checking');
  const [dbMode, setDbMode] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    getHealth()
      .then((data) => {
        setApiStatus(data.status || 'ok');
        setDbMode(data.database?.mode || '');
      })
      .catch(() => {
        setApiStatus('offline');
      });
  }, []);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar
          apiStatus={apiStatus}
          dbMode={dbMode}
          onToggleMenu={() => setMenuOpen((prev) => !prev)}
        />
        <div className="app-body">
          <Sidebar isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/sentiment" element={<Sentiment />} />
              <Route path="/classify" element={<ImageClassifier />} />
              <Route path="/history" element={<History />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
