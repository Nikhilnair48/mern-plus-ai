import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAppDispatch } from '../store/store';
import { clearCart } from '../store/cartSlice';
export default function AccountNav() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  if (loading) return <span className="text-sm text-slate-500">Checking session...</span>;
  if (!user) return <Link className="button-primary" to="/login">Log in</Link>;
  return <div className="flex flex-wrap items-center gap-3 text-sm">
    <span className="font-medium">Hi, {user.name}</span>
    {user.role === 'admin' ? <Link className="text-emerald-800 font-semibold" to="/admin/courses">Admin</Link> : <Link className="text-emerald-800 font-semibold" to="/library">My learning</Link>}
    <button className="button-secondary" onClick={async () => { try { await logout(); dispatch(clearCart()); navigate('/courses'); } catch { alert('Could not log out. Try again.'); } }}>Log out</button>
  </div>;
}
