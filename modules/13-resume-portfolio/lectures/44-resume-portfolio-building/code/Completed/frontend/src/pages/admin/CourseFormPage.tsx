import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, errorMessage } from '../../api';
import type { FullCourse } from '../../types';
const empty = { title: '', category: 'Frontend', description: '', prerequisites: '', price: 0, modules: [{ title: '', content: '' }], published: false };
export default function CourseFormPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState(empty);
    const [loading, setLoading] = useState(!!id);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [loadFailed, setLoadFailed] = useState(false);
    useEffect(() => { let active = true; setError(''); setLoadFailed(false); setForm(empty); setLoading(!!id); if (id)
        api.get<FullCourse[]>('/admin/courses').then(r => { const course = r.data.find(c => c._id === id); if (!course)
            throw new Error('Course not found.'); if (active)
            setForm({ ...course, price: course.price / 100 }); }).catch(e => { if (active) {
            setError(errorMessage(e));
            setLoadFailed(true);
        } }).finally(() => { if (active)
            setLoading(false); }); return () => { active = false; }; }, [id]);
    async function submit(e: FormEvent) { e.preventDefault(); setBusy(true); setError(''); try {
        const body = { ...form, price: Math.round(form.price * 100) };
        if (id)
            await api.patch(`/admin/courses/${id}`, body);
        else
            await api.post('/admin/courses', body);
        navigate('/admin/courses');
    }
    catch (e) {
        setError(errorMessage(e));
    }
    finally {
        setBusy(false);
    } }
    return <><Link to="/admin/courses" className="text-emerald-800 font-semibold">Back to courses</Link><h1 className="text-3xl font-bold my-6">{id ? 'Edit course' : 'Create course'}</h1>{error && <p role="alert" className="notice text-red-700 mb-4">{error}</p>}{loading ? <p className="notice">Loading...</p> : !loadFailed && <form className="panel grid gap-4 max-w-3xl" onSubmit={submit}>
 {(['title', 'category', 'description', 'prerequisites'] as const).map(field => <label key={field} className="capitalize">{field}{field === 'description' || field === 'prerequisites' ? <textarea required value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })}/> : <input required value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })}/>}</label>)}
 <label>Price (INR)<input required type="number" min="1" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })}/></label>
 <h2 className="font-bold text-xl">Modules</h2>{form.modules.map((m, i) => <section className="border border-stone-200 rounded-lg p-4 grid gap-3" key={i}><label>Module {i + 1} title<input required value={m.title} onChange={e => setForm({ ...form, modules: form.modules.map((v, j) => j === i ? { ...v, title: e.target.value } : v) })}/></label><label>Lesson text<textarea required rows={4} value={m.content} onChange={e => setForm({ ...form, modules: form.modules.map((v, j) => j === i ? { ...v, content: e.target.value } : v) })}/></label>{form.modules.length > 1 && <button type="button" className="button-secondary" onClick={() => setForm({ ...form, modules: form.modules.filter((_, j) => j !== i) })}>Remove module</button>}</section>)}
 <button type="button" className="button-secondary" onClick={() => setForm({ ...form, modules: [...form.modules, { title: '', content: '' }] })}>Add module</button><label className="flex items-center gap-2"><input type="checkbox" checked={form.published} onChange={e => setForm({ ...form, published: e.target.checked })}/> Published</label><button className="button-primary" disabled={busy}>{busy ? 'Saving...' : 'Save course'}</button></form>}</>;
}
