import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '../api';
import type { User } from '../types';
type AuthValue = { user: User | null; loading: boolean; login: (email: string, password: string) => Promise<User>; logout: () => Promise<void> };
const AuthContext = createContext<AuthValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    api.get<User>('/auth/me').then(response => { if (active) setUser(response.data); })
      .catch(() => { if (active) setUser(null); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  async function login(_email: string, _password: string): Promise<User> {
    // TODO 3: send credentials, store the returned user, and return it.
    throw new Error('TODO 3: Connect the login API.');
  }
  async function logout() { await api.post('/auth/logout'); setUser(null); }
  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
