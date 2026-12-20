# 🩸 BloodBondhu – Blood Donation Platform

BloodBondhu is a full-stack blood donation platform that connects blood donors with people who need blood. It helps users find donors, manage donation requests, and support the platform through online funding.

🌐 **Live Website:** [https://blood-bondhu.vercel.app](https://blood-bondhu.vercel.app)

⚙️ **Backend API:** [https://blood-bondhu.onrender.com](https://blood-bondhu.onrender.com)

## ✨ Features

- User registration and login.
- Role-based dashboards for Admin, Donor, and Volunteer.
- User profile management with profile image upload.
- Admin user management and account status control.
- Search donors by blood group, district, and upazila.
- Create and manage blood donation requests.
- Donation request status tracking.
- Stripe Checkout payment integration.
- Funding history and total funding overview.
- AI-powered BloodBondhu Assistant chatbot.
- Responsive design for desktop and mobile devices.

## 🛠️ Technology Stack

**Frontend**

- Next.js
- React
- Tailwind CSS
- JavaScript

**Backend**

- Node.js
- Express.js
- MongoDB
- Mongoose

**Integrations**

- JWT Authentication
- ImageBB
- Stripe
- Groq AI

**Deployment**

- Vercel
- Render
- MongoDB Atlas

## 📁 Project Structure

```text
Blood-Bondhu/
├── client/
│   ├── app/
│   ├── components/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   ├── scripts/
│   └── package.json
│
└── README.md
```

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/diptadevroy091-gif/Blood-Bondhu.git
cd Blood-Bondhu
```

### 2. Backend Setup

```bash
cd server
npm install
npm run dev
```

Backend URL:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Frontend URL:

`http://localhost:3000`

## ⚙️ Configuration

Configure the required application settings and credentials privately in your local environment files and deployment platform.

**Security Notes:**

- Never upload `.env` or `.env.local` files to GitHub.
- Never expose API keys, database credentials, or JWT secrets.
- Keep all private credentials secure.
- Use environment variables for sensitive configuration.

## 🌍 Live Deployment

| Service  | URL                                                                    |
| -------- | ---------------------------------------------------------------------- |
| Frontend | [https://blood-bondhu.vercel.app](https://blood-bondhu.vercel.app)     |
| Backend  | [https://blood-bondhu.onrender.com](https://blood-bondhu.onrender.com) |

## 👨‍💻 Author

**Dipta Dev Roy**

- GitHub: [https://github.com/diptadevroy091-gif](https://github.com/diptadevroy091-gif)
- LinkedIn: [https://www.linkedin.com/in/dipta-dev-roy-93ba81437/](https://www.linkedin.com/in/dipta-dev-roy-93ba81437/)

---

**BloodBondhu – Every Drop of Blood Can Save a Life.** ❤️
