export type PaymentResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
export type CheckoutOptions = { key: string; amount: number; currency: string; name: string; order_id: string; handler: (response: PaymentResponse) => void; modal: { ondismiss: () => void } };
type CheckoutConstructor = new (options: CheckoutOptions) => { open: () => void };
declare global { interface Window { Razorpay?: CheckoutConstructor } }
export async function loadCheckout(): Promise<CheckoutConstructor> {
  if (window.Razorpay) return window.Razorpay;
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    const timer = window.setTimeout(() => { script.remove(); reject(new Error('Checkout could not load.')); }, 15000);
    script.onload = () => { clearTimeout(timer); resolve(); };
    script.onerror = () => { clearTimeout(timer); script.remove(); reject(new Error('Checkout could not load.')); };
    document.head.appendChild(script);
  });
  if (!window.Razorpay) throw new Error('Checkout is unavailable.');
  return window.Razorpay;
}
