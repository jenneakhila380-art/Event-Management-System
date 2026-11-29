import { useLocation, useNavigate } from 'react-router-dom';
import '../styles/booking.css';

function Payment() {
  const navigate = useNavigate();
  const location = useLocation();

  const booking = location.state?.booking;

  if (!booking) {
    return (
      <div className="payment-page">
        <h2>Booking details not found</h2>
        <button onClick={() => navigate('/events')}>
          Explore Events
        </button>
      </div>
    );
  }
const handlePayment = () => {
  const existingBookings = JSON.parse(
    localStorage.getItem('myBookings') || '[]'
  );

  existingBookings.push(booking);

  localStorage.setItem(
    'myBookings',
    JSON.stringify(existingBookings)
  );

  alert('Demo payment successful!');

  navigate('/booking-confirmation', {
    state: { booking },
  });
};
  

  return (
    <div className="payment-page">
      <div className="payment-card">
        <h1>Payment</h1>
        <p>Complete your booking for {booking.eventTitle}</p>

        <div className="payment-summary">
          <p>
            <strong>Event:</strong> {booking.eventTitle}
          </p>
          <p>
            <strong>Tickets:</strong> {booking.quantity}
          </p>
          <p>
            <strong>Total Amount:</strong> ₹{booking.totalPrice}
          </p>
        </div>

        <h3>Select Payment Method</h3>

        <label>
          <input type="radio" name="payment" defaultChecked />
          UPI
        </label>

        <label>
          <input type="radio" name="payment" />
          Credit / Debit Card
        </label>

        <label>
          <input type="radio" name="payment" />
          Cash on Event Day
        </label>

        <button onClick={handlePayment}>
          Pay ₹{booking.totalPrice}
        </button>
      </div>
    </div>
  );
}

export default Payment;