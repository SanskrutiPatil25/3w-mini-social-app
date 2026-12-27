import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import Feed from './pages/Feed';
import './styles/app.css';

function App() {
  const { user, loading } = useAuth();
  if (loading) return <p className="note">Loading…</p>;
  const guest = (el) => (user ? <Navigate to="/" /> : el);
  return (
    <Routes>
      <Route path="/" element={user ? <Feed /> : <Navigate to="/login" />} />
      <Route path="/login" element={guest(<AuthPage key="in" />)} />
      <Route path="/signup" element={guest(<AuthPage key="up" signup />)} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
ReactDOM.createRoot(document.getElementById('root')).render(<BrowserRouter><AuthProvider><App /></AuthProvider></BrowserRouter>);
