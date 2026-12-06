import { Link } from 'react-router-dom';
import type { Course } from '../types';

export function formatPrice(paise: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(paise / 100);
}

const categoryStyle: Record<string, { symbol: string; className: string }> = {
  Frontend: { symbol: '< />', className: 'cover-blue' },
  Backend: { symbol: '{ API }', className: 'cover-green' },
  AI: { symbol: '∿ AI', className: 'cover-purple' },
  Database: { symbol: '[ DB ]', className: 'cover-gold' },
  Architecture: { symbol: '→ ◇ →', className: 'cover-slate' }
};

export function CourseCover({ category }: { category: string }) {
  const style = categoryStyle[category] ?? categoryStyle.Architecture;
  return (
    <div className={`course-cover ${style.className}`} aria-hidden="true">
      <span className="cover-kicker">SKILLSHELF / {category.toUpperCase()}</span>
      <span className="cover-symbol">{style.symbol}</span>
    </div>
  );
}

export default function CourseCard({ course }: { course: Course }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <CourseCover category={course.category} />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">{course.category} · {course.modules.length} modules</p>
        <h3 className="mt-2 text-lg font-bold tracking-tight text-slate-900">{course.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{course.description}</p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
          <span className="text-lg font-bold text-slate-900">{formatPrice(course.price)}</span>
          <Link className="button-primary" to={`/courses/${course._id}`}>View course <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </article>
  );
}
