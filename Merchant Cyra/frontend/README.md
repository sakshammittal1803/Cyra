# Merchant Cyra Frontend

Modern React + TypeScript frontend for the Merchant Cyra application.

## 🚀 Features

- ✅ React 18 with TypeScript
- ✅ Vite for fast development
- ✅ Tailwind CSS for styling
- ✅ Firebase integration
- ✅ Google OAuth authentication
- ✅ Real-time order management
- ✅ Menu management
- ✅ Dashboard with statistics
- ✅ Responsive design

## 📋 Prerequisites

- Node.js 18+ and npm
- Backend API running (see backend README)

## 🔧 Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
```

## 🏃 Running the Application

### Development Mode
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Production Build
```bash
npm run build
npm run preview
```

## 🌐 Deployment

### Deploy to Vercel

1. **Install Vercel CLI:**
```bash
npm install -g vercel
```

2. **Login:**
```bash
vercel login
```

3. **Deploy:**
```bash
vercel --prod
```

4. **Configure Environment Variables:**
   - Go to Vercel Dashboard
   - Select your project
   - Go to Settings → Environment Variables
   - Add all variables from `.env.production`

### Deploy via GitHub

1. Push to GitHub
2. Import to Vercel from GitHub
3. Configure environment variables
4. Auto-deploy on push

## 🔑 Environment Variables

### Required Variables

```env
# Firebase
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_DATABASE_URL=your_database_url
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Google OAuth
VITE_GOOGLE_CLIENT_ID=your_client_id

# Backend API
VITE_API_URL=https://your-backend-url.vercel.app
```

## 📁 Project Structure

```
src/
├── components/     # Reusable components
├── pages/         # Page components
├── services/      # API services
├── utils/         # Utility functions
├── config/        # Configuration files
├── App.tsx        # Main app component
└── main.tsx       # Entry point
```

## 🔐 Authentication

The app supports:
- Email/Password authentication
- Google OAuth
- JWT token-based auth

Default credentials (development):
- Email: `admin@kitchen.com`
- Password: `admin123`

## 🎨 Styling

- **Tailwind CSS** for utility-first styling
- **Responsive design** for mobile and desktop
- **Custom components** with consistent design

## 📊 Features

### Dashboard
- Real-time order statistics
- Revenue tracking
- Order status overview
- Recent orders list

### Order Management
- View all orders
- Update order status
- Cancel orders
- Filter by status

### Menu Management
- Add/Edit/Delete menu items
- Category management
- Availability toggle
- Price management

### Authentication
- Secure login/signup
- Google OAuth integration
- Session management
- Protected routes

## 🧪 Testing

```bash
# Run tests (if configured)
npm test

# Build for production
npm run build
```

## 🐛 Troubleshooting

### Issue: API Connection Failed

**Check:**
1. Backend is running
2. `VITE_API_URL` is correct
3. CORS is configured on backend

**Solution:**
```env
VITE_API_URL=https://your-correct-backend-url.vercel.app
```

### Issue: Firebase Not Working

**Check:**
1. Firebase credentials are correct
2. Firebase project is active
3. Firebase rules allow access

### Issue: Google OAuth Not Working

**Check:**
1. Google Client ID is correct
2. Authorized redirect URIs include your domain
3. OAuth consent screen is configured

## 📚 Documentation

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Firebase Documentation](https://firebase.google.com/docs)

## 🔄 Updates

To update dependencies:
```bash
npm update
```

To check for outdated packages:
```bash
npm outdated
```

## 📞 Support

For issues or questions:
1. Check this README
2. Review backend documentation
3. Check browser console for errors
4. Contact development team

## 🎯 Production Checklist

- [ ] Environment variables configured
- [ ] Backend URL updated
- [ ] Firebase credentials verified
- [ ] Google OAuth configured
- [ ] Build succeeds: `npm run build`
- [ ] Preview works: `npm run preview`
- [ ] All features tested
- [ ] Responsive design verified

## 🚀 Quick Deploy

```bash
# Build and deploy
npm run build
vercel --prod
```

## 📝 License

Proprietary and confidential.
