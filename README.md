# ⚡ FlowPOS - Modern Point of Sale System

FlowPOS is a high-performance, full-stack POS solution designed for retail and service-based businesses. Built with the MERN stack, it features a sleek dark-themed UI, secure authentication, and real-time inventory and job tracking.

---

## ✨ Features

- **Advanced Authentication**: 
  - Secure Login & Register with role-based access (Admin, Cashier, Supervisor).
  - Two-step registration process with real-time password strength validation.
  - Full Password Recovery flow using **Nodemailer** and **Crypto** tokens.
- **Business Management**:
  - Customer CRM and detailed profile tracking.
  - Job and Service management for service-oriented businesses.
  - Automated Invoicing and Payment tracking.
- **Modern UI/UX**:
  - Interactive alerts using **SweetAlert2**.
  - Responsive layout built with CSS Grid and modern typography.
  - Protected routing for secure data access.

---

## 🛠️ Tech Stack

**Frontend:**
- React.js (Hooks & Context API)
- React Router v7
- SweetAlert2
- TanStack Query (React Query)

**Backend:**
- Node.js & Express
- MongoDB with Mongoose
- JWT (JSON Web Tokens)
- Nodemailer (Email Service)

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js installed
- MongoDB Atlas account or local MongoDB instance

### 2. Installation
Clone the repository and install dependencies for both the client and server:

```bash
# Install Server dependencies
cd server
npm install

# Install Client dependencies
cd ../client
npm install --legacy-peer-deps
```

### 3. Environment Setup
Create a `.env` file in the **server** directory:

```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_secret_key
JWT_EXPIRE=30d

# Email Settings (for Password Reset)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-character-app-password
```

### 4. Running the App
Start the backend:
```bash
cd server
npm run dev
```

Start the frontend:
```bash
cd client
npm start
```

---

## 🔒 Security Note
This project uses **Gmail App Passwords** for email delivery. Never commit your `.env` file to version control.

---

## 📄 License
This project is licensed under the MIT License.
