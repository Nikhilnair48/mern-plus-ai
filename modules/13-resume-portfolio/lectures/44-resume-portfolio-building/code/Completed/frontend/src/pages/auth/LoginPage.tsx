import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../api';
export default function LoginPage() {
    const { login, loading } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const location = useLocation();
    const navigate = useNavigate();
    const from = location.state?.from as string | undefined;
    async function submit(event: FormEvent) {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            const user = await login(email, password);
            navigate(user.role === 'admin' ? '/admin/courses' : from && !from.startsWith('/admin') ? from : '/courses', { replace: true });
        }
        catch (error) {
            setError(errorMessage(error, 'Could not log in.'));
        }
        finally {
            setBusy(false);
        }
    }
    return <form className="form-panel" onSubmit={submit}>
    <h1 className="text-3xl font-bold">Welcome back</h1><p className="text-slate-600">Log in to continue learning.</p>
    {location.state?.registered && <p className="notice text-emerald-800">Account created. Please log in.</p>}
    {error && <p role="alert" className="notice text-red-700">{error}</p>}
    <label>Email<input required type="email" value={email} onChange={e => setEmail(e.target.value)}/></label>
    <label>Password<input required type="password" value={password} onChange={e => setPassword(e.target.value)}/></label>
    <button className="button-primary" disabled={busy || loading}>{busy ? 'Logging in...' : 'Log in'}</button>
    <p className="text-sm">New here? <Link className="text-emerald-800 font-semibold" to="/register" state={{ from }}>Create an account</Link></p>
  </form>;
}
