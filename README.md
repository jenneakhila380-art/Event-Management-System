# 🎉 Eventify - Event Discovery & Ticket Booking Platform

Welcome to **Eventify**! Eventify is a modern, easy-to-use web platform designed to help people discover exciting events happening around them, book tickets in seconds, receive digital QR entry passes, and help organizers host their own events smoothly.

---

## 🌟 What Can You Do on Eventify?

### 👤 For Attendees & Visitors
1. **Discover Events Easily:**
   - Search by keyword, artist, or topic.
   - Filter events by city (e.g., Hyderabad, Mumbai, Bangalore) or category (Technology, Music, Workshops, Arts, Business).
   - Sort events by price (Free or Paid) or date.
2. **Day & Night Mode (Theme Toggle):**
   - Click the Sun / Moon icon in the top navigation bar anytime to switch between a crisp, clean **Light Mode** and an eye-friendly **Dark Mode**. Your preference is automatically remembered.
3. **Seamless Ticket Booking:**
   - Select how many tickets you need (1 to 10 attendees).
   - Enter your name, email, and phone number.
   - For free events, registration is instant.
4. **Convenient Payment Options:**
   - Choose your preferred payment method: **UPI (Google Pay, PhonePe, Paytm, BHIM)**, **Credit/Debit Card**, **Net Banking**, or **Pay at the Venue**.
5. **Digital QR Code Admission Pass:**
   - As soon as your ticket is booked, you receive a digital admission ticket with a unique **scannable QR code** and reference number.
   - Simply show the QR code on your phone at the event entrance for fast, paperless check-in.
6. **Download & Print Tickets:**
   - Click the **"Download & Print Ticket Pass"** button anytime to print your ticket or save it as a clean PDF file.
7. **Manage Your Bookings:**
   - Visit **My Bookings** anytime to review your upcoming events, check ticket details, re-open your QR pass, or cancel a booking with one click.

---

### 🧑‍💼 For Event Organizers
1. **Host & Publish Events:**
   - Create new event listings with custom titles, descriptions, dates, locations, ticket pricing, and maximum attendee capacity.
2. **Dedicated Organizer Dashboard:**
   - Track ticket sales, total revenue, and registered attendees in real time.
3. **Attendee Verification:**
   - View your attendee list, verify booking reference IDs, and monitor gate admissions.

---

### 🛡️ For Administrators
1. **Admin Control Center:**
   - Access comprehensive platform stats: total registered users, active events, and total ticket sales.
2. **Content & Category Management:**
   - Add, edit, or delete platform categories (Technology, Music, Education, etc.).
   - Monitor reported content and manage platform safety.

---

## 🚀 How to Run Eventify on Your Computer (Quick Guide)

You only need two things installed on your computer:
- **Node.js** (v18 or higher)
- **PostgreSQL** database (running on your local machine)

### Step 1: Start the Backend (API Server)
1. Open your terminal and go to the backend folder:
   ```bash
   cd Event-Management-System/backend
   ```
2. Start the backend server:
   ```bash
   node dist/index.js
   ```
   *You will see:* `Eventify Backend running at http://localhost:5001`

### Step 2: Start the Frontend (Website)
1. Open a second terminal window and go to the frontend folder:
   ```bash
   cd Event-Management-System/frontend
   ```
2. Start the website:
   ```bash
   npx vite --port 5173
   ```
   *You will see:* `Local: http://localhost:5173/`

### Step 3: Open in Your Browser
- Open your browser and visit: **`http://localhost:5173`**
- That’s it! The website is ready to explore.

---

## 🔑 Ready-to-Use Accounts for Testing

You can explore the site without typing passwords, or test different user roles using these accounts:

| Role | Email / Access | Description |
| :--- | :--- | :--- |
| **Guest Access** | Click **"Continue as Guest"** on the Login screen | Instantly explore events and book tickets without filling passwords. |
| **Regular Attendee** | Sign up with any email or use `testuser@eventify.com` | Standard visitor who books tickets and views their passes. |
| **Organizer / Admin** | `organizer@eventify.com` (Password: `password123`) | Unlocks the **Admin Dashboard** and **Organizer Control Center**. |

---

## ❓ Frequently Asked Questions (FAQ)

- **Q: Do I need an account to browse events?**  
  *No, you can freely search, filter, and explore all events as a guest visitor.*
- **Q: Where can I see my tickets after booking?**  
  *Go to the top navigation bar and click **"My Bookings"** to see all your active passes.*
- **Q: Can I print my ticket or save it on my phone?**  
  *Yes! On the confirmation screen or in My Bookings, click **"Download & Print Ticket Pass"** to print or save as a PDF.*
- **Q: How does the entrance check-in work?**  
  *Each ticket comes with a unique QR code. Simply show this QR code at the event gate on your phone screen.*
