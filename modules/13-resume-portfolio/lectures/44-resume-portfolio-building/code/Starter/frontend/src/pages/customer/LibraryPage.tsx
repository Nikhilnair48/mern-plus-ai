import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../../api';
import type { Order, CartItem } from '../../types';
export default function LibraryPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    useEffect(() => { api.get<Order[]>('/orders/mine').then(r => setOrders(r.data)).catch(e => setError(errorMessage(e, 'Could not load purchases.'))).finally(() => setLoading(false)); }, []);
    const courses = Array.from(new Map<string, CartItem>(orders.filter(o => o.status === 'paid').flatMap(o => o.items).map(item => [item.courseId, item])).values());
    return <><h1 className="text-3xl font-bold mb-2">My learning</h1><p className="text-slate-600 mb-6">Your purchased courses.</p>{loading ? <p className="notice">Loading...</p> : error ? <p className="notice text-red-700">{error}</p> : !courses.length ? <p className="notice">No purchases yet. <Link to="/courses" className="underline">Explore courses</Link></p> : <div className="grid gap-4 sm:grid-cols-2">{courses.map(course => <article className="panel" key={course.courseId}><h2 className="font-bold text-xl">{course.title}</h2><Link className="button-primary mt-4" to={`/learn/${course.courseId}`}>Start learning</Link></article>)}</div>}</>;
}
