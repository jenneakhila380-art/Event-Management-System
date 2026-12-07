import { pool } from './index';
import bcrypt from 'bcryptjs';

export async function initDb() {
  console.log('Initializing database tables...');

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(50) DEFAULT 'attendee',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    ALTER TABLE users ADD COLUMN IF NOT EXISTS twofa_secret VARCHAR(64);
    ALTER TABLE users ADD COLUMN IF NOT EXISTS twofa_enabled BOOLEAN DEFAULT false;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMP WITH TIME ZONE;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS privacy_accepted_at TIMESTAMP WITH TIME ZONE;

    CREATE TABLE IF NOT EXISTS user_sessions (
      id UUID PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      user_agent TEXT,
      ip_address VARCHAR(100),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      last_active_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
      revoked_at TIMESTAMP WITH TIME ZONE
    );

    CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);

    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      category VARCHAR(50) NOT NULL,
      event_date VARCHAR(50) NOT NULL,
      start_time VARCHAR(50),
      end_time VARCHAR(50),
      location VARCHAR(150) NOT NULL,
      price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
      total_tickets INTEGER DEFAULT 100,
      status VARCHAR(30) DEFAULT 'Published',
      is_featured BOOLEAN DEFAULT false,
      description TEXT,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    ALTER TABLE events ADD COLUMN IF NOT EXISTS start_time VARCHAR(50);
    ALTER TABLE events ADD COLUMN IF NOT EXISTS end_time VARCHAR(50);
    ALTER TABLE events ADD COLUMN IF NOT EXISTS total_tickets INTEGER DEFAULT 100;
    ALTER TABLE events ADD COLUMN IF NOT EXISTS status VARCHAR(30) DEFAULT 'Published';

    CREATE TABLE IF NOT EXISTS registrations (
      id SERIAL PRIMARY KEY,
      event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      attendee_name VARCHAR(100) NOT NULL,
      attendee_email VARCHAR(150) NOT NULL,
      phone VARCHAR(50),
      quantity INTEGER DEFAULT 1,
      total_price NUMERIC(10, 2) DEFAULT 0.00,
      payment_status VARCHAR(30) DEFAULT 'Completed',
      payment_method VARCHAR(50) DEFAULT 'Free',
      transaction_id VARCHAR(100),
      payment_date TIMESTAMP WITH TIME ZONE,
      checked_in BOOLEAN DEFAULT false,
      checked_in_at TIMESTAMP WITH TIME ZONE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    ALTER TABLE registrations ADD COLUMN IF NOT EXISTS phone VARCHAR(50);
    ALTER TABLE registrations ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 1;
    ALTER TABLE registrations ADD COLUMN IF NOT EXISTS total_price NUMERIC(10, 2) DEFAULT 0.00;
    ALTER TABLE registrations ADD COLUMN IF NOT EXISTS payment_status VARCHAR(30) DEFAULT 'Completed';
    ALTER TABLE registrations ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50) DEFAULT 'Free';
    ALTER TABLE registrations ADD COLUMN IF NOT EXISTS transaction_id VARCHAR(100);
    ALTER TABLE registrations ADD COLUMN IF NOT EXISTS payment_date TIMESTAMP WITH TIME ZONE;

    CREATE TABLE IF NOT EXISTS event_feedback (
      id SERIAL PRIMARY KEY,
      event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      review TEXT DEFAULT '',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (event_id, user_id)
    );
    CREATE TABLE IF NOT EXISTS wishlists (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, event_id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL DEFAULT 'general',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

    ALTER TABLE registrations ADD COLUMN IF NOT EXISTS checked_in BOOLEAN DEFAULT false;
    ALTER TABLE registrations ADD COLUMN IF NOT EXISTS checked_in_at TIMESTAMP WITH TIME ZONE;

    -- Cancellation tracking
ALTER TABLE registrations
ADD COLUMN IF NOT EXISTS cancellation_status VARCHAR(30) DEFAULT 'Active';

ALTER TABLE registrations
ADD COLUMN IF NOT EXISTS cancellation_reason TEXT;

ALTER TABLE registrations
ADD COLUMN IF NOT EXISTS cancellation_requested_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE registrations
ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMP WITH TIME ZONE;

-- Refund tracking
ALTER TABLE registrations
ADD COLUMN IF NOT EXISTS refund_status VARCHAR(30) DEFAULT 'Not Requested';

ALTER TABLE registrations
ADD COLUMN IF NOT EXISTS refund_amount NUMERIC(10, 2) DEFAULT 0.00;

ALTER TABLE registrations
ADD COLUMN IF NOT EXISTS refund_id VARCHAR(255);

ALTER TABLE registrations
ADD COLUMN IF NOT EXISTS refunded_at TIMESTAMP WITH TIME ZONE;

    CREATE TABLE IF NOT EXISTS payments (
      id SERIAL PRIMARY KEY,
      registration_id INTEGER NOT NULL
        REFERENCES registrations(id) ON DELETE CASCADE,
      razorpay_order_id VARCHAR(255) UNIQUE NOT NULL,
      razorpay_payment_id VARCHAR(255),
      amount INTEGER NOT NULL,
      currency VARCHAR(10) DEFAULT 'INR',
      status VARCHAR(30) DEFAULT 'Created',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS event_sessions (
      id SERIAL PRIMARY KEY,
      event_id INTEGER NOT NULL
        REFERENCES events(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      description TEXT DEFAULT '',
      session_date VARCHAR(50) NOT NULL,
      start_time VARCHAR(50) NOT NULL,
      end_time VARCHAR(50) NOT NULL,
      speaker_name VARCHAR(150) DEFAULT '',
      speaker_details TEXT DEFAULT '',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    ALTER TABLE event_sessions
    ADD COLUMN IF NOT EXISTS speaker_designation VARCHAR(255) DEFAULT '';

    CREATE TABLE IF NOT EXISTS categories (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) UNIQUE NOT NULL,
      description TEXT DEFAULT '',
      icon VARCHAR(100) DEFAULT 'category',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reports (
      id SERIAL PRIMARY KEY,
      event_id INTEGER REFERENCES events(id) ON DELETE SET NULL,
      content_title VARCHAR(255) NOT NULL,
      content_type VARCHAR(50) DEFAULT 'Event',
      reported_by VARCHAR(150) NOT NULL,
      reason TEXT NOT NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'Pending',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS organizer_applications (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      phone VARCHAR(50) NOT NULL,
      organization VARCHAR(200) NOT NULL,
      organization_type VARCHAR(100),
      website VARCHAR(255),
      experience VARCHAR(100),
      description TEXT,
      event_categories TEXT[] DEFAULT '{}',
      status VARCHAR(30) NOT NULL DEFAULT 'Pending',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    UPDATE users
    SET role = 'admin'
    WHERE email = 'admin@eventify.com' AND role != 'admin';

    INSERT INTO categories (name, description, icon)
    VALUES
      ('Technology', 'Tech events and conferences', 'terminal'),
      ('Music', 'Music shows and concerts', 'graphic_eq'),
      ('Education', 'Workshops and learning events', 'school'),
      ('Arts', 'Art and cultural events', 'palette'),
      ('Business', 'Business and networking events', 'trending_up')
    ON CONFLICT (name) DO NOTHING;
  `);

  console.log('Tables verified.');
}

export async function seedDb() {
  await initDb();

  const userCheck = await pool.query('SELECT COUNT(*) FROM users');

  if (parseInt(userCheck.rows[0].count, 10) === 0) {
    const defaultPassword = await bcrypt.hash('password123', 10);

    await pool.query(`
      INSERT INTO users (name, email, password_hash, role)
      VALUES
        ('Admin User', 'admin@eventify.com', $1, 'admin'),
        ('Test Attendee', 'user@eventify.com', $1, 'attendee')
    `, [defaultPassword]);

    console.log('Seeded demo users.');
  }

  const eventCheck = await pool.query('SELECT COUNT(*) FROM events');

  if (parseInt(eventCheck.rows[0].count, 10) === 0) {
    await pool.query(`
      INSERT INTO events (title, category, event_date, location, price, is_featured, description)
      VALUES
        ('Future Tech Summit', 'technology', 'DEC 15, 2026', 'Hyderabad, India', 299, true, 'Explore the future of AI, cloud, and modern software technologies with industry leaders.'),
        ('Live Music Night', 'music', 'DEC 20, 2026', 'Hyderabad, India', 499, true, 'An unforgettable night of indie rock, electronic fusion, and live acoustics.'),
        ('Creative Design Workshop', 'education', 'DEC 25, 2026', 'Hyderabad, India', 0, true, 'Hands-on UI/UX and product design workshop for aspiring designers.'),
        ('Art and Culture Festival', 'arts', 'JAN 05, 2027', 'Bangalore, India', 199, false, 'Immerse yourself in traditional and modern art exhibits, craft workshops, and performances.'),
        ('Startup Networking Meet', 'business', 'JAN 10, 2027', 'Chennai, India', 799, false, 'Connect with founders, investors, and innovators in the startup ecosystem.'),
        ('Web Development Bootcamp', 'technology', 'JAN 15, 2027', 'Pune, India', 0, false, 'Full stack web development crash course covering modern frameworks and APIs.');
    `);

    console.log('Seeded 6 Eventify events matching UI.');
  }
}

if (require.main === module) {
  seedDb()
    .then(() => {
      console.log('Seed completed successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}