import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { removeCourse, clearCart, selectCartItems, selectCartTotal } from '../../store/cartSlice';
import { formatPrice } from '../../components/CourseCard';
import { loadCheckout } from '../../payment';
import type { PaymentResponse } from '../../payment';
type GatewayOrder = {
    id: string;
    keyId: string;
    amount: number;
    gatewayOrderId: string;
};
type Verification = {
    orderId: string;
    payment: PaymentResponse;
};
export default function CartPage() {
    const items = useAppSelector(selectCartItems);
    const total = useAppSelector(selectCartTotal);
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { user, loading } = useAuth();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [retry, setRetry] = useState<Verification | null>(null);
    async function verify(value: Verification) {
        setRetry(value);
        setBusy(true);
        setError('');
        try {
            await api.post(`/orders/${value.orderId}/verify`, value.payment, { timeout: 45000 });
            setRetry(null);
            dispatch(clearCart());
            navigate('/library');
        }
        catch (error) {
            setError(errorMessage(error, 'Payment confirmation failed. Retry verification without paying again.'));
        }
        finally {
            setBusy(false);
        }
    }
    async function checkout() {
        if (!user) {
            navigate('/login', { state: { from: '/cart' } });
            return;
        }
        setBusy(true);
        setError('');
        try {
            const { data: order } = await api.post<GatewayOrder>('/orders', { courseIds: items.map(item => item.courseId), displayedTotal: total }, { timeout: 45000 });
            const Checkout = await loadCheckout();
            const payment = new Checkout({ key: order.keyId, amount: order.amount, currency: 'INR', name: 'SkillShelf', order_id: order.gatewayOrderId,
                handler: response => { void verify({ orderId: order.id, payment: response }); }, modal: { ondismiss: () => setBusy(false) } });
            payment.open();
        }
        catch (error) {
            setError(errorMessage(error, 'Checkout failed. Please check configuration and connectivity.'));
            setBusy(false);
        }
    }
    return <><h1 className="text-3xl font-bold mb-5">Shopping cart</h1>
    {error && <p className="notice text-red-700 mb-4" role="alert">{error}</p>}
    {retry && <div className="notice mb-4"><p className="mb-3">Payment response received. Do not pay again or refresh the page.</p><button disabled={busy} className="button-primary" onClick={() => void verify(retry)}>Retry verification</button></div>}
    {!items.length ? <p className="notice">Your cart is empty. <Link className="text-emerald-800 underline" to="/courses">Explore courses</Link></p> : <div className="grid gap-6 lg:grid-cols-[1fr_310px]">
      <section className="panel divide-y divide-stone-200">{items.map(item => <div key={item.courseId} className="flex flex-wrap items-center gap-4 py-4"><Link className="font-semibold flex-1" to={`/courses/${item.courseId}`}>{item.title}</Link><span>{formatPrice(item.price)}</span><button className="button-secondary" disabled={busy || !!retry} onClick={() => dispatch(removeCourse(item.courseId))}>Remove</button></div>)}</section>
      <aside className="panel self-start"><h2 className="font-bold text-xl">Order summary</h2><p className="flex justify-between mt-5"><span>Total</span><strong>{formatPrice(total)}</strong></p><p className="text-xs text-slate-500 mt-3">One-time purchase. Razorpay Test Mode only.</p><button className="button-primary mt-5 w-full justify-center" disabled={loading || busy || !!retry} onClick={() => void checkout()}>{busy ? 'Please wait...' : user ? 'Pay with Razorpay' : 'Log in to checkout'}</button></aside>
    </div>}</>;
}
