import { Link, NavLink, Outlet } from 'react-router-dom';
import AccountNav from '../components/AccountNav';

export default function AdminLayout() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-stone-200 bg-white">
        <div className="site-width flex flex-wrap gap-4 py-4 items-center justify-between">
          <Link to="/admin/courses" className="flex items-center gap-2 font-bold text-xl">
            <span className="brand-mark">S</span> SkillShelf Admin
          </Link>
          <AccountNav />
        </div>
      </header>
      <div className="site-width grid gap-6 py-8 lg:grid-cols-[190px_1fr]">
        <aside className="panel self-start !p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">Manage</p>
          <nav className="flex flex-wrap gap-2 lg:flex-col">
            <NavLink to="/admin/courses" className={({ isActive }) => isActive ? 'button-primary' : 'button-secondary'}>Courses</NavLink>
            <NavLink to="/admin/orders" className={({ isActive }) => isActive ? 'button-primary' : 'button-secondary'}>Orders</NavLink>
            <Link to="/courses" className="button-secondary">View storefront</Link>
          </nav>
        </aside>
        <main className="min-w-0"><Outlet /></main>
      </div>
    </div>
  );
}
