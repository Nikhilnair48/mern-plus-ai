import { useAppDispatch, useAppSelector } from '../../store/store';
import { addCourse, selectCartItems } from '../../store/cartSlice';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../api';
import type { Course } from '../../types';
import { CourseCover, formatPrice } from '../../components/CourseCard';
export default function CourseDetailsPage() {
    const { id } = useParams();
    const dispatch = useAppDispatch();
    const inCart = useAppSelector(selectCartItems).some(item => item.courseId === id);
    const [course, setCourse] = useState<Course | null>(null);
    const [error, setError] = useState('');
    useEffect(() => {
        let active = true;
        setCourse(null);
        setError('');
        api.get<Course>(`/courses/${id}`)
            .then(response => { if (active)
            setCourse(response.data); })
            .catch(() => { if (active)
            setError('Could not load this course. It may not be available.'); });
        return () => { active = false; };
    }, [id]);
    return (<>
      <Link to="/courses" className="text-sm font-semibold text-emerald-800 hover:underline">← Back to courses</Link>
      {error ? <p role="alert" className="notice mt-5 text-red-700">{error}</p> : !course ? <p role="status" className="notice mt-5">Loading course…</p> : (<div className="mt-6 grid items-start gap-7 lg:grid-cols-[1fr_340px]">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">{course.category}</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900">{course.title}</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">{course.description}</p>
            <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-6">
              <h2 className="text-xl font-bold text-slate-900">Prerequisites</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{course.prerequisites}</p>
            </section>
            <section className="mt-5 rounded-2xl border border-stone-200 bg-white p-6">
              <h2 className="text-xl font-bold text-slate-900">Course curriculum</h2>
              <ol className="mt-4 divide-y divide-stone-200">
                {course.modules.map((module, index) => (<li key={index} className="flex items-center gap-4 py-4 text-sm font-medium text-slate-800">
                    <span className="rounded-md bg-emerald-50 px-2 py-1 font-semibold text-emerald-800">{String(index + 1).padStart(2, '0')}</span>
                    {module.title}
                  </li>))}
              </ol>
            </section>
          </div>
          <aside className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            <CourseCover category={course.category}/>
            <div className="p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">One-time purchase</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">{formatPrice(course.price)}</p>
              <p className="mt-3 text-sm text-slate-600">{course.modules.length} learning modules</p>
              <button className="button-primary mt-5 w-full justify-center" disabled={inCart} onClick={() => dispatch(addCourse({ courseId: course._id, title: course.title, price: course.price }))}>{inCart ? "Added to cart" : "Add to cart"}</button><Link to="/cart" className="block mt-3 text-sm text-center text-emerald-800 font-semibold">View cart</Link>
            </div>
          </aside>
        </div>)}
    </>);
}
