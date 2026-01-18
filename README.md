# Next.js Authentication App

A modern, full-featured authentication application built with Next.js 16, React 19, TypeScript, MongoDB, and NextAuth.js.

## Features

- 🔐 **Email/Password Authentication** - Secure user registration and login
- 🌐 **Google OAuth** - One-click authentication with Google
- 🔒 **Password Reset** - Forgot password functionality with email verification
- 🎨 **Dark/Light Mode** - Theme switching with persistence using next-themes
- 🛡️ **Protected Routes** - Middleware-based route protection
- 📱 **Responsive Design** - Mobile-friendly UI with Tailwind CSS v4
- 🔐 **Secure** - Password hashing with bcryptjs, JWT sessions

## Tech Stack

- **Framework:** Next.js 16.1.2 (App Router)
- **React:** 19.2.3
- **Language:** TypeScript 5
- **Database:** MongoDB with Mongoose 9.1.4
- **Authentication:** NextAuth.js v4.24.13
- **Styling:** Tailwind CSS v4.1.18
- **Theme Management:** next-themes 0.4.6
- **UI Components:** Custom components with modern patterns

## Getting Started

### Prerequisites

- Node.js 18+ 
- MongoDB (local or Atlas)
- Google OAuth credentials (optional, for Google sign-in)
- Email SMTP credentials (for password reset)

### Installation

1. Clone the repository or navigate to the project directory:

```bash
cd next-js-figma-to-code
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env.local` file in the root directory:

```env
# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here-change-in-production

# MongoDB
MONGODB_URI=mongodb://localhost:27017/nextjs-auth-app

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Email (for password reset)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-email-password
EMAIL_FROM=noreply@yourapp.com
```

4. Generate a NextAuth secret:

```bash
openssl rand -base64 32
```

5. Run the development server:

```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/
│   ├── (auth)/              # Auth pages (login, register, etc.)
│   ├── (protected)/         # Protected routes (dashboard)
│   ├── api/                 # API routes
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Home page
│   └── globals.css          # Global styles with Tailwind v4
├── components/
│   ├── auth/                # Authentication forms
│   └── ui/                  # Reusable UI components
├── lib/                     # Utilities and configs
├── models/                  # MongoDB models
├── middleware.ts            # Route protection
└── types/                   # TypeScript type definitions
```

## Features in Detail

### Authentication

- **Email/Password:** Standard registration and login with password validation
- **Google OAuth:** One-click sign-in with Google account
- **Password Reset:** Secure token-based password reset via email
- **Session Management:** JWT-based sessions with NextAuth.js

### Theme Management

- Toggle between dark and light modes using next-themes
- Theme preference saved automatically
- Respects system preferences on first visit
- Smooth transitions between themes

### Route Protection

- Middleware automatically redirects unauthenticated users
- Protected routes require authentication
- Auth pages redirect if already logged in

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXTAUTH_URL` | Base URL of your application | Yes |
| `NEXTAUTH_SECRET` | Secret for JWT encryption | Yes |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | No |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | No |
| `EMAIL_HOST` | SMTP server host | No* |
| `EMAIL_PORT` | SMTP server port | No* |
| `EMAIL_USER` | SMTP username | No* |
| `EMAIL_PASSWORD` | SMTP password | No* |
| `EMAIL_FROM` | From email address | No* |

*Required for password reset functionality

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Security Best Practices

- Passwords are hashed using bcryptjs v3.0.3
- JWT tokens for session management
- CSRF protection via NextAuth.js
- Environment variables for secrets
- Secure password reset tokens with expiration
- Input validation on all forms

## License

MIT
