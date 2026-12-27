import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));
  const logout = () => { localStorage.removeItem('token'); setUser(null); };
  const login = ({ token, user }) => { localStorage.setItem('token', token); setUser(user); };
  useEffect(() => {
    if (!loading) return;
    api.get('/auth/me').then((r) => setUser(r.data.user))
      .catch((e) => e.response?.status === 401 && logout()).finally(() => setLoading(false));
  }, []);
  return <Ctx.Provider value={{ user, loading, login, logout }}>{children}</Ctx.Provider>;
}
