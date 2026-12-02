import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import OrganizerSidebar from '../components/OrganizerSidebar';
import { getAuthToken } from '../utils/auth';
import '../styles/organizer-attendees.css';

interface Booking {
  bookingId?: string | number;
  id?: string | number;
  eventId?: number;
  eventTitle?: string;
  name?: string;
  userName?: string;
  attendeeName?: string;
  attendeeEmail?: string;
  email?: string;
  userEmail?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  paymentDate?: string;
  quantity?: number;
  checkedIn?: boolean;
  checkedInAt?: string;
}

interface CheckInResult {
  success: boolean;
  message?: string;
  error?: string;
  attendee?: string;
  email?: string;
  event?: string;
  checkedInAt?: string;
  alreadyCheckedIn?: boolean;
}

type AttendeeFilter = 'all' | 'checked' | 'pending';

function OrganizerAttendees() {
  const [attendees, setAttendees] = useState<Booking[]>([]);
  const [activeFilter, setActiveFilter] = useState<AttendeeFilter>('all');

  const [scannerActive, setScannerActive] = useState(false);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanResult, setScanResult] = useState<CheckInResult | null>(null);
  const [scannerError, setScannerError] = useState('');

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const processingRef = useRef(false);

  const fetchAttendees = async () => {
    try {
      const token = getAuthToken();

      const response = await fetch(
        'http://localhost:5001/api/organizers/bookings',
        {
          headers: token
            ? { Authorization: `Bearer ${token}` }
            : {},
        }
      );

      if (!response.ok) {
        throw new Error('Failed to load attendees');
      }

      const data = await response.json();

      setAttendees(
        Array.isArray(data.bookings) ? data.bookings : []
      );
    } catch (error) {
      console.error('Error loading organizer attendees:', error);
      setAttendees([]);
    }
  };

  useEffect(() => {
    fetchAttendees();

    return () => {
      const scanner = scannerRef.current;

      if (scanner?.isScanning) {
        scanner.stop().catch(console.error);
      }
    };
  }, []);

  const stopScanner = async () => {
    const scanner = scannerRef.current;

    if (scanner?.isScanning) {
      try {
        await scanner.stop();
      } catch (error) {
        console.error('Error stopping scanner:', error);
      }
    }

    setScannerActive(false);
  };

  const verifyTicket = async (decodedText: string) => {
    if (processingRef.current) return;

    processingRef.current = true;
    setScanLoading(true);
    setScanResult(null);
    setScannerError('');

    await stopScanner();

    try {
      let qrData: {
        id?: number;
        event?: string;
        email?: string;
      };

      try {
        qrData = JSON.parse(decodedText);
      } catch {
        throw new Error('Invalid QR code. This is not an Eventify ticket.');
      }

      if (!qrData.id || !qrData.event || !qrData.email) {
        throw new Error('QR code is missing required ticket information.');
      }

      const token = getAuthToken();

      const response = await fetch(
        'http://localhost:5001/api/checkin/verify',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token
              ? { Authorization: `Bearer ${token}` }
              : {}),
          },
          body: JSON.stringify(qrData),
        }
      );

      const data: CheckInResult = await response.json();

      setScanResult(data);

      if (data.success) {
        await fetchAttendees();
      }
    } catch (error) {
      setScanResult({
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Unable to verify ticket.',
      });
    } finally {
      setScanLoading(false);
      processingRef.current = false;
    }
  };

  const startScanner = async () => {
    setScanResult(null);
    setScannerError('');

    try {
      const scanner = new Html5Qrcode('eventify-qr-reader');
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          verifyTicket(decodedText);
        },
        () => {
          // Ignore normal frames without a QR code.
        }
      );

      setScannerActive(true);
    } catch (error) {
      console.error('Scanner error:', error);
      setScannerError(
        'Unable to access camera. Please allow camera permission and try again.'
      );
      setScannerActive(false);
    }
  };

  // Calculate check-in counts
  const checkedInCount = attendees.filter(
    (attendee) => attendee.checkedIn === true
  ).length;

  const pendingCount = attendees.length - checkedInCount;

  // Filter attendees
  const filteredAttendees = attendees.filter((attendee) => {
    if (activeFilter === 'checked') {
      return attendee.checkedIn === true;
    }

    if (activeFilter === 'pending') {
      return attendee.checkedIn !== true;
    }

    return true;
  });

  return (
    <div className="organizer-attendees-layout">
      <OrganizerSidebar />

      <main className="organizer-attendees-content">
        <h1>Manage Attendees</h1>
        <p>View registrations and verify attendee tickets.</p>

        {/* QR Check-In Section */}
        <div className="checkin-panel">
          <div className="checkin-heading">
            <div>
              <h2>QR Code Check-In</h2>
              <p>Scan attendee tickets to verify event entry.</p>
            </div>

            <span className="material-symbols-outlined">
              qr_code_scanner
            </span>
          </div>

          <div className="checkin-scanner">
            <div id="eventify-qr-reader"></div>
          </div>

          {!scannerActive && !scanLoading && (
            <button
              type="button"
              onClick={startScanner}
              className="checkin-start-btn"
            >
              <span className="material-symbols-outlined">
                photo_camera
              </span>
              Start QR Scanner
            </button>
          )}

          {scannerActive && (
            <button
              type="button"
              onClick={stopScanner}
              className="checkin-stop-btn"
            >
              Stop Scanner
            </button>
          )}

          {scanLoading && (
            <p className="checkin-loading">
              Verifying ticket...
            </p>
          )}

          {scannerError && (
            <div className="checkin-result error">
              {scannerError}
            </div>
          )}

          {scanResult && (
            <div
              className={`checkin-result ${
                scanResult.success ? 'success' : 'error'
              }`}
            >
              <h3>
                {scanResult.success
                  ? '✓ Check-In Successful'
                  : scanResult.alreadyCheckedIn
                  ? 'Already Checked In'
                  : '✕ Verification Failed'}
              </h3>

              <p>{scanResult.message || scanResult.error}</p>

              {scanResult.attendee && (
                <p>
                  <strong>Attendee:</strong> {scanResult.attendee}
                </p>
              )}

              {scanResult.event && (
                <p>
                  <strong>Event:</strong> {scanResult.event}
                </p>
              )}

              {scanResult.checkedInAt && (
                <p>
                  <strong>Checked in at:</strong>{' '}
                  {new Date(scanResult.checkedInAt).toLocaleString()}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Registration Summary */}
        <div className="attendee-summary">
          <div className="attendee-stat-card">
            <h3>Total Registrations</h3>
            <h2>{attendees.length}</h2>
          </div>

          <div className="attendee-stat-card">
            <h3>Checked In</h3>
            <h2>{checkedInCount}</h2>
          </div>

          <div className="attendee-stat-card">
            <h3>Not Checked In</h3>
            <h2>{pendingCount}</h2>
          </div>
        </div>

        {/* Attendee Filters */}
        <div className="attendee-filters">
          <button
            type="button"
            className={`attendee-filter-btn ${
              activeFilter === 'all' ? 'active' : ''
            }`}
            onClick={() => setActiveFilter('all')}
          >
            All Attendees ({attendees.length})
          </button>

          <button
            type="button"
            className={`attendee-filter-btn checked-filter ${
              activeFilter === 'checked' ? 'active' : ''
            }`}
            onClick={() => setActiveFilter('checked')}
          >
            Checked In ({checkedInCount})
          </button>

          <button
            type="button"
            className={`attendee-filter-btn pending-filter ${
              activeFilter === 'pending' ? 'active' : ''
            }`}
            onClick={() => setActiveFilter('pending')}
          >
            Not Checked In ({pendingCount})
          </button>
        </div>

        {/* Attendee Table */}
        <div className="attendee-table-container">
          <h2>
            {activeFilter === 'all'
              ? 'Registered Attendees'
              : activeFilter === 'checked'
              ? 'Checked In Attendees'
              : 'Not Checked In Attendees'}
          </h2>

          {filteredAttendees.length === 0 ? (
            <p className="no-attendees">
              {activeFilter === 'checked'
                ? 'No attendees have checked in yet.'
                : activeFilter === 'pending'
                ? 'All registered attendees have checked in!'
                : 'No attendees have registered for your events yet.'}
            </p>
          ) : (
            <div className="attendee-table-scroll">
              <table className="attendee-table">
                <thead>
                  <tr>
                    <th>Attendee</th>
                    <th>Email</th>
                    <th>Event</th>
                    <th>Tickets</th>
                    <th>Payment Status</th>
                    <th>Payment Method</th>
                    <th>Check-In Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAttendees.map((attendee, index) => (
                    <tr
                      key={
                        attendee.bookingId ||
                        attendee.id ||
                        index
                      }
                    >
                      <td>
                        {attendee.attendeeName ||
                          attendee.userName ||
                          attendee.name ||
                          'Guest'}
                      </td>

                      <td>
                        {attendee.attendeeEmail ||
                          attendee.userEmail ||
                          attendee.email ||
                          'Not available'}
                      </td>

                      <td>
                        {attendee.eventTitle || 'Event'}
                      </td>

                      <td>{attendee.quantity || 1}</td>

                      <td>
                        <span className="attendee-status">
                          {attendee.paymentStatus || 'Pending'}
                        </span>
                      </td>

                      <td>
                        {attendee.paymentMethod || 'N/A'}
                      </td>

                      <td>
                        {attendee.checkedIn ? (
                          <span className="checkin-badge checked">
                            Checked In
                          </span>
                        ) : (
                          <span className="checkin-badge pending">
                            Not Checked In
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default OrganizerAttendees;