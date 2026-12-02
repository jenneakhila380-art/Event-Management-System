import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { getAuthToken, isAuthenticatedUser } from '../utils/auth';

function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const loggedIn = isAuthenticatedUser();

  const booking = location.state?.booking;

  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking' | 'venue'>('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!loggedIn) {
      navigate('/login', {
        replace: true,
        state: { message: 'Please log in to complete ticket payment.' },
      });
    }
  }, [loggedIn, navigate]);

  if (!loggedIn) {
    return null;
  }

  if (!booking) {
    return (
      <div className="pt-32 pb-20 min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
        <span className="material-symbols-outlined text-5xl text-outline mb-3">credit_card_off</span>
        <h2 className="text-xl font-bold text-on-surface">No pending payment found</h2>
        <p className="text-sm text-on-surface-variant mt-1 mb-6">Please select an event ticket to proceed with checkout.</p>
        <Link
          to="/events"
          className="px-6 py-2.5 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:opacity-90 transition-opacity"
        >
          Explore Events
        </Link>
      </div>
    );
  }

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);

    try {
      const token = getAuthToken();
      const transactionId = `TXN-${Date.now().toString().slice(-8)}`;
      const response = await fetch(
        `http://localhost:5001/api/registrations/${booking.bookingId}/pay`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            paymentMethod: paymentMethod.toUpperCase(),
            transactionId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Payment failed');
      }

      navigate('/booking-confirmation', {
        state: { booking: data.booking },
      });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to process payment. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="relative pt-28 pb-20 min-h-screen flex items-center justify-center px-4 sm:px-6">
      <div className="w-full max-w-xl rounded-3xl bg-surface-container/90 border border-outline/15 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-5 border-b border-outline/10">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-primary">Checkout</span>
            <h1 className="font-display font-bold text-2xl text-on-surface mt-0.5">Payment Details</h1>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-outline uppercase font-semibold">Total Amount</span>
            <p className="text-2xl font-extrabold text-tertiary">₹{booking.totalPrice}</p>
          </div>
        </div>

        {/* Order Summary Pill */}
        <div className="my-5 p-4 rounded-2xl bg-surface-container-lowest/80 border border-outline/10">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-sm text-on-surface">{booking.eventTitle}</h3>
              <p className="text-xs text-on-surface-variant mt-0.5">
                {booking.quantity} {booking.quantity > 1 ? 'tickets' : 'ticket'} • {booking.attendeeName}
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-primary px-2.5 py-1 rounded-lg bg-primary/10">
              Pass #{booking.bookingId}
            </span>
          </div>
        </div>

        {/* Payment Methods */}
        <form onSubmit={handlePayment} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-outline uppercase tracking-wider mb-3">
              Select Payment Option
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${paymentMethod === 'upi'
                  ? 'border-primary bg-primary/10 text-primary shadow-sm'
                  : 'border-outline/15 bg-surface-container-lowest/60 text-on-surface-variant hover:border-outline/30'
                  }`}
              >
                <span className="material-symbols-outlined text-2xl">qr_code_scanner</span>
                <span className="text-xs font-semibold">UPI / QR</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${paymentMethod === 'card'
                  ? 'border-primary bg-primary/10 text-primary shadow-sm'
                  : 'border-outline/15 bg-surface-container-lowest/60 text-on-surface-variant hover:border-outline/30'
                  }`}
              >
                <span className="material-symbols-outlined text-2xl">credit_card</span>
                <span className="text-xs font-semibold">Card</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('netbanking')}
                className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${paymentMethod === 'netbanking'
                  ? 'border-primary bg-primary/10 text-primary shadow-sm'
                  : 'border-outline/15 bg-surface-container-lowest/60 text-on-surface-variant hover:border-outline/30'
                  }`}
              >
                <span className="material-symbols-outlined text-2xl">account_balance</span>
                <span className="text-xs font-semibold">NetBanking</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('venue')}
                className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${paymentMethod === 'venue'
                  ? 'border-primary bg-primary/10 text-primary shadow-sm'
                  : 'border-outline/15 bg-surface-container-lowest/60 text-on-surface-variant hover:border-outline/30'
                  }`}
              >
                <span className="material-symbols-outlined text-2xl">store</span>
                <span className="text-xs font-semibold">At Venue</span>
              </button>
            </div>
          </div>

          {/* Conditional inputs */}
          {paymentMethod === 'upi' && (
            <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline/10 space-y-3">
              <label className="block text-xs font-semibold text-outline">Virtual Payment Address (VPA / UPI ID)</label>
              <input
                type="text"
                placeholder="e.g. name@okhdfcbank or 9876543210@paytm"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 text-sm text-on-surface focus:outline-none focus:border-primary"
              />
              <p className="text-[11px] text-outline flex items-center gap-1">
                <span className="material-symbols-outlined text-xs text-tertiary">check_circle</span>
                Instant verification across Google Pay, PhonePe, Paytm, and BHIM
              </p>
            </div>
          )}

          {paymentMethod === 'card' && (
            <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline/10 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-outline mb-1">Card Number</label>
                <input
                  type="text"
                  placeholder="4532 •••• •••• ••••"
                  maxLength={19}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-outline mb-1">Expiry (MM/YY)</label>
                  <input
                    type="text"
                    placeholder="12/28"
                    maxLength={5}
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-outline mb-1">CVV</label>
                  <input
                    type="password"
                    placeholder="•••"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>
          )}

          {paymentMethod === 'netbanking' && (
            <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline/10 space-y-2">
              <label className="block text-xs font-semibold text-outline">Select Your Bank</label>
              <select className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 text-sm text-on-surface focus:outline-none focus:border-primary">
                <option>HDFC Bank</option>
                <option>State Bank of India (SBI)</option>
                <option>ICICI Bank</option>
                <option>Axis Bank</option>
                <option>Kotak Mahindra Bank</option>
              </select>
            </div>
          )}

          {paymentMethod === 'venue' && (
            <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline/10">
              <p className="text-xs text-on-surface-variant flex items-center gap-2">
                <span className="material-symbols-outlined text-sm text-primary">info</span>
                Pay in cash or by UPI directly at the venue help desk prior to entry.
              </p>
            </div>
          )}

          {/* Action Button */}
          <button
            type="submit"
            disabled={processing}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-bold text-sm shadow-[0_0_20px_rgba(160,120,255,0.4)] hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {processing ? (
              <>
                <span className="material-symbols-outlined text-base animate-spin">progress_activity</span>
                <span>Authorizing Payment...</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-base">lock</span>
                <span>Confirm & Pay ₹{booking.totalPrice}</span>
              </>
            )}
          </button>
        </form>

        <p className="text-center text-[11px] text-outline mt-4">
          256-bit encrypted secure checkout. Instant ticket pass generation.
        </p>
      </div>
    </div>
  );
}

export default Payment;