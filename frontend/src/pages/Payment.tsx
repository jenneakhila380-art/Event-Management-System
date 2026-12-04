import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { getAuthToken, isAuthenticatedUser } from '../utils/auth';
import { API_BASE_URL } from '../config/env';

interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayResponse) => void;
  modal: {
    ondismiss: () => void;
  };
  theme: {
    color: string;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, callback: (response: any) => void) => void;
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const loggedIn = isAuthenticatedUser();

  const booking = location.state?.booking;

  const [processing, setProcessing] = useState(false);
  const [sdkReady, setSdkReady] = useState(false);

  // Load Razorpay Checkout SDK.
  useEffect(() => {
    if (window.Razorpay) {
      setSdkReady(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;

    script.onload = () => setSdkReady(true);
    script.onerror = () => {
      alert('Unable to load Razorpay Checkout. Please refresh and try again.');
    };

    document.body.appendChild(script);

    return () => {
      script.onload = null;
      script.onerror = null;
    };
  }, []);

  useEffect(() => {
    if (!loggedIn) {
      navigate('/login', {
        replace: true,
        state: { message: 'Please log in to complete ticket payment.' },
      });
    }
  }, [loggedIn, navigate]);

  if (!loggedIn) return null;

  if (!booking) {
    return (
      <div className="pt-32 pb-20 min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
        <span className="material-symbols-outlined text-5xl text-outline mb-3">
          credit_card_off
        </span>
        <h2 className="text-xl font-bold text-on-surface">
          No pending payment found
        </h2>
        <p className="text-sm text-on-surface-variant mt-1 mb-6">
          Please select an event ticket to proceed with checkout.
        </p>
        <Link
          to="/events"
          className="px-6 py-2.5 rounded-xl bg-primary text-on-primary font-semibold text-sm"
        >
          Explore Events
        </Link>
      </div>
    );
  }

  const handlePayment = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (processing) return;

    if (!sdkReady || !window.Razorpay) {
      alert('Razorpay is still loading. Please try again.');
      return;
    }

    const token = getAuthToken();

    if (!token) {
      alert('Please log in again.');
      navigate('/login');
      return;
    }

    setProcessing(true);

    try {
      // 1. Create Razorpay order through backend.
      const orderResponse = await fetch(
        `${API_BASE_URL}/api/payments/create-order`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            bookingId: booking.bookingId,
          }),
        }
      );

      const orderData = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(orderData.error || 'Unable to create payment order');
      }

      // 2. Open Razorpay Checkout.
      const options: RazorpayOptions = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Eventify',
        description: `Ticket booking - ${booking.eventTitle}`,
        order_id: orderData.orderId,

        // 3. Receive payment response and verify on backend.
        handler: async (paymentResponse) => {
          try {
            const verifyResponse = await fetch(
              `${API_BASE_URL}/api/payments/verify`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(paymentResponse),
              }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(
                verifyData.error || 'Payment verification failed'
              );
            }

            // 4. Navigate only after backend verification.
            navigate('/booking-confirmation', {
              state: {
                booking: {
                  ...booking,
                  paymentStatus: 'Completed',
                  paymentMethod: 'Razorpay',
                  transactionId: paymentResponse.razorpay_payment_id,
                  paymentDate: new Date().toISOString(),
                },
              },
            });
          } catch (error) {
            alert(
              error instanceof Error
                ? error.message
                : 'Payment verification failed. Please contact support.'
            );
            setProcessing(false);
          }
        },

        modal: {
          ondismiss: () => {
            setProcessing(false);
          },
        },

        theme: {
          color: '#8b5cf6',
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on('payment.failed', (response) => {
        console.error('Razorpay payment failed:', response);
        alert(
          response.error?.description || 'Payment failed. Please try again.'
        );
        setProcessing(false);
      });

      razorpay.open();
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'Unable to process payment. Please try again.'
      );
      setProcessing(false);
    }
  };

  return (
    <div className="relative pt-28 pb-20 min-h-screen flex items-center justify-center px-4 sm:px-6">
      <div className="w-full max-w-xl rounded-3xl bg-surface-container/90 border border-outline/15 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">

        <div className="flex items-center justify-between pb-5 border-b border-outline/10">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
              Secure Checkout
            </span>
            <h1 className="font-display font-bold text-2xl text-on-surface mt-0.5">
              Payment Details
            </h1>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-outline uppercase font-semibold">
              Total Amount
            </span>
            <p className="text-2xl font-extrabold text-tertiary">
              ₹{booking.totalPrice}
            </p>
          </div>
        </div>

        <div className="my-5 p-4 rounded-2xl bg-surface-container-lowest/80 border border-outline/10">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-sm text-on-surface">
                {booking.eventTitle}
              </h3>
              <p className="text-xs text-on-surface-variant mt-0.5">
                {booking.quantity}{' '}
                {booking.quantity > 1 ? 'tickets' : 'ticket'} •{' '}
                {booking.attendeeName}
              </p>
            </div>

            <span className="text-xs font-mono font-semibold text-primary px-2.5 py-1 rounded-lg bg-primary/10">
              Pass #{booking.bookingId}
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-surface-container-lowest border border-outline/10 space-y-3">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-3xl text-primary">
              verified_user
            </span>
            <div>
              <h3 className="font-semibold text-sm text-on-surface">
                Razorpay Secure Payment
              </h3>
              <p className="text-xs text-on-surface-variant">
                Choose your preferred payment method at checkout.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs text-on-surface-variant">
            <span className="px-3 py-2 rounded-lg bg-surface-container">
              UPI
            </span>
            <span className="px-3 py-2 rounded-lg bg-surface-container">
              Cards
            </span>
            <span className="px-3 py-2 rounded-lg bg-surface-container">
              Net Banking
            </span>
            <span className="px-3 py-2 rounded-lg bg-surface-container">
              Wallets
            </span>
          </div>
        </div>

        <form onSubmit={handlePayment} className="mt-5 space-y-4">
          <button
            type="submit"
            disabled={processing || !sdkReady}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary-container to-secondary text-on-primary-container font-bold text-sm shadow-[0_0_20px_rgba(160,120,255,0.4)] hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {processing ? (
              <>
                <span className="material-symbols-outlined text-base animate-spin">
                  progress_activity
                </span>
                <span>Processing...</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-base">
                  lock
                </span>
                <span>
                  {!sdkReady
                    ? 'Loading Secure Checkout...'
                    : `Pay ₹${booking.totalPrice}`}
                </span>
              </>
            )}
          </button>
        </form>

        <p className="text-center text-[11px] text-outline mt-4">
          Secure checkout powered by Razorpay. Payment confirmation is verified
          by Eventify's backend.
        </p>
      </div>
    </div>
  );
}

export default Payment;