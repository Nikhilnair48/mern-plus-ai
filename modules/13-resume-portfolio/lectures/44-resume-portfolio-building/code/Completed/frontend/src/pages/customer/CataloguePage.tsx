import { useEffect, useState } from 'react';
import CourseCard from '../../components/CourseCard';
import { api } from '../../api';
import type { Course } from '../../types';

export default function CataloguePage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // TEACHING POINT: fetch data from Express through the Vite proxy.
  useEffect(() => {
    api.get<Course[]>('/courses')
      .then(response => setCourses(response.data))
      .catch(() => setError('Could not load courses. Check that the API is running, then refresh.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="hero rounded-3xl px-6 py-10 sm:px-12 sm:py-14">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-200">The developer learning library</p>
        <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">Learn. Build. Advance.</h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-emerald-50/80">Focused, practical courses for developers who want to build real software.</p>
      </section>
      <section className="mt-10" aria-labelledby="catalogue-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="catalogue-heading" className="text-2xl font-bold tracking-tight text-slate-900">Explore courses</h2>
            <p className="mt-1 text-sm text-slate-600">Choose your next skill.</p>
          </div>
          {!loading && !error && <span className="text-sm text-slate-500">{courses.length} courses</span>}
        </div>
        {loading && <p role="status" className="notice">Loading courses…</p>}
        {error && <p role="alert" className="notice text-red-700">{error}</p>}
        {!loading && !error && courses.length === 0 && <p className="notice">No published courses yet.</p>}
        {!loading && !error && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map(course => <CourseCard key={course._id} course={course} />)}
        </div>}
      </section>
    </>
  );
}
