import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, errorMessage } from '../../api';
import type { FullCourse } from '../../types';
export default function LearnPage() {
    const { id } = useParams();
    const [course, setCourse] = useState<FullCourse | null>(null);
    const [error, setError] = useState('');
    const [index, setIndex] = useState(0);
    useEffect(() => { let active = true; setCourse(null); setError(''); setIndex(0); api.get<FullCourse>(`/courses/${id}/content`).then(r => { if (active)
        setCourse(r.data); }).catch(e => { if (active)
        setError(errorMessage(e, 'Could not load lesson.')); }); return () => { active = false; }; }, [id]);
    return <><Link to="/library" className="text-emerald-800 font-semibold text-sm">Back to My learning</Link>{error ? <p className="notice mt-4 text-red-700">{error}</p> : !course ? <p className="notice mt-4">Loading course...</p> : <><h1 className="text-3xl font-bold my-6">{course.title}</h1><div className="grid gap-5 lg:grid-cols-[250px_1fr]"><aside className="panel self-start"><h2 className="font-bold mb-3">Modules</h2>{course.modules.map((m, i) => <button key={i} onClick={() => setIndex(i)} className={`block text-left w-full p-3 rounded-lg text-sm ${i === index ? 'bg-emerald-100 font-bold' : 'hover:bg-stone-100'}`}>{i + 1}. {m.title}</button>)}</aside><article className="panel"><h2 className="text-2xl font-bold mb-4">{course.modules[index]?.title}</h2><p className="leading-relaxed whitespace-pre-wrap">{course.modules[index]?.content}</p></article></div></>}</>;
}
