# ☕ Coffee Corner — Full Stack Application

A complete React + Node.js + MySQL full-stack coffee shop website with Docker deployment, Razorpay payments, and email/SMS notifications.

---

## 🚀 Quick Start (Docker)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### Run in 3 steps:
```bash
# 1. Clone / extract this project
cd coffee-corner-app

# 2. (Optional) Edit credentials in docker-compose.yml — see Configuration below

# 3. Start everything
docker-compose up --build
```

The app will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **MySQL**: localhost:3306

---

## 🗂 Project Structure

```
coffee-corner-app/
├── docker-compose.yml          # Orchestrates all 3 containers
├── mysql-init/
│   └── init.sql                # Database schema + seed data
├── backend/
│   ├── Dockerfile
│   ├── server.js               # Express app entry point
│   ├── config/
│   │   ├── db.js               # MySQL connection pool
│   │   └── notifications.js    # Email (Nodemailer) + SMS (Twilio)
│   ├── middleware/
│   │   └── auth.js             # JWT authentication middleware
│   └── routes/
│       ├── auth.js             # Register / Login / Admin Login
│       ├── payment.js          # Razorpay order + verification
│       └── contact.js          # Contact form + Admin APIs
└── frontend/
    ├── Dockerfile
    ├── public/
    │   └── images/             # All original coffee images
    └── src/
        ├── App.js              # React Router setup
        ├── api.js              # Axios API client
        ├── context/
        │   ├── AuthContext.js  # User auth state
        │   └── CartContext.js  # Shopping cart state
        ├── components/
        │   ├── Navbar.js       # Navbar with Login/Register buttons
        │   └── Footer.js
        ├── pages/
        │   ├── Home.js
        │   ├── About.js
        │   ├── Menu.js
        │   ├── Products.js
        │   ├── Contact.js
        │   ├── Cart.js
        │   ├── Login.js        # User login → redirects to Home
        │   ├── Register.js     # Registration → redirects to Home
        │   ├── AdminLogin.js   # Separate admin login
        │   ├── Payment.js      # Razorpay checkout (UPI/Card/Bank)
        │   └── Admin.js        # Admin dashboard
        └── styles/
            └── global.css      # Original UI preserved exactly
```

---

## ⚙️ Configuration

Edit `docker-compose.yml` under the `backend` service environment:

### 📧 Email (Gmail)
1. Enable 2FA on your Gmail
2. Generate an [App Password](https://myaccount.google.com/apppasswords)
3. Update:
```yaml
EMAIL_USER: your_gmail@gmail.com
EMAIL_PASS: your_16_char_app_password
```

### 📱 SMS (Twilio)
1. Sign up at [twilio.com](https://www.twilio.com)
2. Get your Account SID, Auth Token, and Phone Number
3. Update:
```yaml
TWILIO_ACCOUNT_SID: ACxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN: your_auth_token
TWILIO_PHONE: +1234567890
```

### 💳 Razorpay Payments
1. Sign up at [razorpay.com](https://razorpay.com)
2. Get Test API keys from Dashboard → Settings → API Keys
3. Update:
```yaml
RAZORPAY_KEY_ID: rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET: your_secret_key
```
Also update in frontend service:
```yaml
REACT_APP_RAZORPAY_KEY_ID: rzp_test_xxxxxxxxxxxx
```

> **Without real keys**: The app runs in Demo Mode — payments are simulated and still trigger email/SMS (if configured).

---

## 👤 Default Accounts

| Role  | Email                     | Password  |
|-------|---------------------------|-----------|
| Admin | admin@coffeecorner.com    | password  |

---

## 🛒 User Flow

1. **Browse** → Home → Menu → Products
2. **Add to Cart** → Click "Order Now" on any product
3. **Cart** → Review items, click "Proceed to Checkout"
4. **Login required** → If not logged in, redirected to Login
5. **Payment** → Razorpay opens with UPI / Card / Net Banking options
6. **Confirmation** → Email + SMS sent after successful payment

## 🔐 Auth Flow

- **Login** button in Navbar → `/login` → Redirects to Home after success
- **Register** button in Navbar → `/register` → Redirects to Home + sends Email/SMS
- **Admin Login** → `/admin-login` → Redirects to `/admin` dashboard

---

## 🗄 Database Schema

| Table | Description |
|-------|-------------|
| `users` | User accounts (name, email, phone, hashed password, role) |
| `products` | Coffee products catalog |
| `orders` | Customer orders with Razorpay IDs |
| `order_items` | Individual items per order |
| `contact_messages` | Contact form submissions |

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create user account |
| POST | `/api/auth/login` | User login → JWT |
| POST | `/api/auth/admin-login` | Admin login → JWT |
| POST | `/api/payment/create-order` | Create Razorpay order |
| POST | `/api/payment/verify` | Verify payment signature |
| GET  | `/api/payment/orders` | Get user's order history |
| POST | `/api/contact` | Submit contact form |
| GET  | `/api/admin/users` | Admin: list all users |
| GET  | `/api/admin/orders` | Admin: list all orders |
| GET  | `/api/health` | API health check |

---

## 📱 Responsive Design
- ✅ Desktop (1200px+)
- ✅ Laptop (992px–1200px)
- ✅ Tablet (768px–992px)
- ✅ Mobile (< 768px) — Hamburger menu with Login/Register links

---

## 🛑 Stop the Application
```bash
docker-compose down
```

To also remove database data:
```bash
docker-compose down -v
```

---

## 🔧 Development (without Docker)

### Backend
```bash
cd backend
npm install
# Create .env with DB credentials
npm start
```

### Frontend
```bash
cd frontend
npm install
REACT_APP_API_URL=http://localhost:5000/api npm start
```

### MySQL (local)
```bash
mysql -u root -p < mysql-init/init.sql
```
