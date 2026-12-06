import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../../api';
import { formatPrice } from '../../components/CourseCard';
import type { FullCourse } from '../../types';
export default function AdminCoursesPage() {
    const [courses, setCourses] = useState<FullCourse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState('');
    useEffect(() => { api.get<FullCourse[]>('/admin/courses').then(r => setCourses(r.data)).catch(e => setError(errorMessage(e, 'Could not load courses.'))).finally(() => setLoading(false)); }, []);
    async function toggle(course: FullCourse) { setBusy(course._id); setError(''); try {
        const r = await api.patch<FullCourse>(`/admin/courses/${course._id}`, { published: !course.published });
        setCourses(old => old.map(c => c._id === course._id ? r.data : c));
    }
    catch (e) {
        setError(errorMessage(e));
    }
    finally {
        setBusy('');
    } }
    return <><div className="flex justify-between items-center gap-3 mb-6"><div><h1 className="text-3xl font-bold">Course management</h1><p className="text-slate-600 mt-1">Manage your catalogue and publication status.</p></div><Link to="/admin/courses/new" className="button-primary">New course</Link></div>{error && <p className="notice text-red-700 mb-4">{error}</p>}{loading ? <p className="notice">Loading...</p> : !courses.length && !error ? <p className="notice">No courses yet.</p> : courses.length > 0 && <div className="panel overflow-x-auto"><table className="data-table"><thead><tr><th>Course</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>{courses.map(c => <tr key={c._id}><td><strong>{c.title}</strong><p className="text-xs text-slate-500">{c.category}</p></td><td>{formatPrice(c.price)}</td><td>{c.published ? 'Published' : 'Draft'}</td><td><div className="flex gap-2"><Link to={`/admin/courses/${c._id}/edit`} className="button-secondary">Edit</Link><button className="button-secondary" disabled={!!busy} onClick={() => void toggle(c)}>{c.published ? 'Unpublish' : 'Publish'}</button></div></td></tr>)}</tbody></table></div>}</>;
}
