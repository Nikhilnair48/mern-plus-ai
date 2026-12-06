import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../../api';
export default function RegisterPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const location = useLocation();
    async function submit(event: FormEvent) {
        event.preventDefault();
        setBusy(true);
        setError('');
        try {
            await api.post('/auth/register', { name, email, password });
            navigate('/login', { replace: true, state: { from: location.state?.from, registered: true } });
        }
        catch (error) {
            setError(errorMessage(error, 'Could not register.'));
        }
        finally {
            setBusy(false);
        }
    }
    return <form className="form-panel" onSubmit={submit}>
    <h1 className="text-3xl font-bold">Start learning</h1><p className="text-slate-600">Create a customer account.</p>
    {error && <p role="alert" className="notice text-red-700">{error}</p>}
    <label>Name<input required value={name} onChange={e => setName(e.target.value)}/></label>
    <label>Email<input required type="email" value={email} onChange={e => setEmail(e.target.value)}/></label>
    <label>Password<input required type="password" minLength={8} value={password} onChange={e => setPassword(e.target.value)}/></label>
    <button className="button-primary" disabled={busy}>{busy ? 'Creating account...' : 'Create account'}</button>
    <Link to="/login" state={location.state} className="text-emerald-800 text-sm">Already registered? Log in</Link>
  </form>;
}
