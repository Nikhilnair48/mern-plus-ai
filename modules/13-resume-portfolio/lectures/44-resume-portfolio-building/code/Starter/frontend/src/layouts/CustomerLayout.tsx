import AccountNav from '../components/AccountNav';
import { useAppSelector } from '../store/store';
import { selectCartCount } from '../store/cartSlice';
import { Link, NavLink, Outlet } from 'react-router-dom';
export default function CustomerLayout() {
    const count = useAppSelector(selectCartCount);
    return (<div className="min-h-screen flex flex-col">
      <header className="border-b border-stone-200 bg-white">
        <div className="site-width flex flex-wrap min-h-17 py-3 items-center justify-between gap-4">
          <Link to="/courses" className="flex items-center gap-2.5 font-bold text-xl tracking-tight text-slate-900">
            <span className="brand-mark" aria-hidden="true">S</span> SkillShelf<span className="-ml-2 text-emerald-700">.</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-3" aria-label="Main navigation">
            <NavLink to="/courses" className="rounded-md px-3 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50">Explore courses</NavLink>
            <NavLink to="/cart" className="text-sm font-semibold text-emerald-800">Cart ({count})</NavLink>
            <AccountNav />
          </nav>
        </div>
      </header>
      <main className="site-width flex-1 py-9 sm:py-12"><Outlet /></main>
      <footer className="border-t border-stone-200 bg-white">
        <div className="site-width flex flex-wrap justify-between gap-2 py-6 text-xs text-slate-500">
          <span>SkillShelf · Practical learning for developers</span>
          <span>Learn. Build. Advance.</span>
        </div>
      </footer>
    </div>);
}
