import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import AdminSidebar from '../components/AdminSidebar';
import { getAuthToken } from '../utils/auth';
import '../styles/admin-qr-scanner.css';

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

function AdminQRScanner() {
  const [scannerActive, setScannerActive] = useState(false);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanResult, setScanResult] = useState<CheckInResult | null>(null);
  const [scannerError, setScannerError] = useState('');

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const processingRef = useRef(false);

  const stopScanner = async () => {
    const scanner = scannerRef.current;

    if (scanner?.isScanning) {
      try {
        await scanner.stop();
      } catch (error) {
        console.error('Error stopping admin scanner:', error);
      }
    }

    setScannerActive(false);
  };

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current;

      if (scanner?.isScanning) {
        scanner.stop().catch(console.error);
      }
    };
  }, []);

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
        throw new Error(
          'Invalid QR code. This is not an Eventify ticket.'
        );
      }

      if (!qrData.id || !qrData.event || !qrData.email) {
        throw new Error(
          'QR code is missing required ticket information.'
        );
      }

      const token = getAuthToken();

      if (!token) {
        throw new Error('Please log in as an administrator.');
      }

      const response = await fetch(
        'http://localhost:5001/api/checkin/verify',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(qrData),
        }
      );

      const data: CheckInResult = await response.json();

      if (!response.ok && !data.error) {
        data.error = 'Ticket verification failed.';
      }

      setScanResult(data);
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
      const scanner = new Html5Qrcode('admin-eventify-qr-reader');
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
          // Ignore frames without a QR code.
        }
      );

      setScannerActive(true);
    } catch (error) {
      console.error('Admin scanner error:', error);

      setScannerError(
        'Unable to access camera. Please allow camera permission and try again.'
      );

      setScannerActive(false);
    }
  };

  return (
    <div className="admin-qr-layout">
      <AdminSidebar />

      <main className="admin-qr-content">
        <div className="admin-qr-header">
          <div>
            <span className="admin-qr-eyebrow">
              EVENTIFY ADMIN CONTROL CENTER
            </span>
            <h1>QR Ticket Scanner</h1>
            <p>
              Scan and verify tickets across all events on the platform.
            </p>
          </div>

          <div className="admin-qr-header-icon">
            <span className="material-symbols-outlined">
              qr_code_scanner
            </span>
          </div>
        </div>

        <div className="admin-qr-info">
          <span className="material-symbols-outlined">
            admin_panel_settings
          </span>
          <div>
            <strong>Administrator Access</strong>
            <p>
              You can verify tickets for events created by any organizer
              or by the admin.
            </p>
          </div>
        </div>

        <section className="admin-qr-panel">
          <div className="admin-qr-panel-heading">
            <div>
              <h2>Scan Event Ticket</h2>
              <p>
                Position the attendee's Eventify QR code inside the camera frame.
              </p>
            </div>

            <span className="material-symbols-outlined">
              photo_camera
            </span>
          </div>

          <div className="admin-qr-camera">
            <div id="admin-eventify-qr-reader"></div>
          </div>

          {!scannerActive && !scanLoading && (
            <button
              type="button"
              onClick={startScanner}
              className="admin-qr-start-btn"
            >
              <span className="material-symbols-outlined">
                qr_code_scanner
              </span>
              Start QR Scanner
            </button>
          )}

          {scannerActive && (
            <button
              type="button"
              onClick={stopScanner}
              className="admin-qr-stop-btn"
            >
              <span className="material-symbols-outlined">
                stop_circle
              </span>
              Stop Scanner
            </button>
          )}

          {scanLoading && (
            <div className="admin-qr-loading">
              <span className="material-symbols-outlined">
                hourglass_top
              </span>
              Verifying ticket...
            </div>
          )}

          {scannerError && (
            <div className="admin-qr-result error">
              <h3>Camera Error</h3>
              <p>{scannerError}</p>
            </div>
          )}

          {scanResult && (
            <div
              className={`admin-qr-result ${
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

              <p>
                {scanResult.message || scanResult.error}
              </p>

              {scanResult.attendee && (
                <p>
                  <strong>Attendee:</strong> {scanResult.attendee}
                </p>
              )}

              {scanResult.email && (
                <p>
                  <strong>Email:</strong> {scanResult.email}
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

          {scanResult && !scannerActive && !scanLoading && (
            <button
              type="button"
              onClick={startScanner}
              className="admin-qr-rescan-btn"
            >
              <span className="material-symbols-outlined">
                refresh
              </span>
              Scan Another Ticket
            </button>
          )}
        </section>

        <div className="admin-qr-note">
          <span className="material-symbols-outlined">info</span>
          <p>
            Only valid, successfully paid tickets can be checked in.
            A ticket that has already been checked in cannot be used again.
          </p>
        </div>
      </main>
    </div>
  );
}

export default AdminQRScanner;