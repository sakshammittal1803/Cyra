// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "YOUR_FIREBASE_API_KEY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "cyra-b50e8.firebaseapp.com",
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://cyra-b50e8-default-rtdb.firebaseio.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "cyra-b50e8",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "cyra-b50e8.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "996230065210",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:996230065210:web:ee980969b2de6b4cf09903",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-4LWJ95K3SR"
};

// Google OAuth Configuration
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "YOUR_GOOGLE_CLIENT_ID";

// Initialize Firebase
let app;
let auth;
let db;
let database;
let storage;
let analytics;
let googleProvider;

try {
  console.log('🔥 Initializing Firebase...');
  app = initializeApp(firebaseConfig);
  console.log('✅ Firebase app initialized');

  // Initialize Firebase Authentication
  auth = getAuth(app);
  console.log('✅ Firebase Auth initialized');

  // Initialize Google Auth Provider with new Client ID
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({
    prompt: 'select_account',
    client_id: googleClientId
  });
  console.log('✅ Google Auth Provider initialized');
  console.log('Google Client ID:', googleClientId);

  // Initialize Cloud Firestore
  db = getFirestore(app);
  console.log('✅ Firestore initialized');

  // Initialize Realtime Database
  database = getDatabase(app);
  console.log('✅ Realtime Database initialized');

  // Initialize Cloud Storage
  storage = getStorage(app);
  console.log('✅ Firebase Storage initialized');

  // Initialize Analytics (only in browser environment)
  if (typeof window !== 'undefined') {
    try {
      analytics = getAnalytics(app);
      console.log('✅ Firebase Analytics initialized');
    } catch (analyticsError) {
      console.warn('⚠️ Analytics initialization failed:', analyticsError.message);
    }
  }

  console.log('🎉 Firebase initialization complete!');
  console.log('Project ID:', firebaseConfig.projectId);
  console.log('Auth Domain:', firebaseConfig.authDomain);

} catch (error) {
  console.error('❌ Firebase initialization failed:', error);
  console.error('Config used:', firebaseConfig);
  console.error('Error details:', {
    code: error.code,
    message: error.message,
    stack: error.stack
  });
  
  // Provide specific guidance based on error
  if (error.message.includes('API key')) {
    console.error('🚨 ISSUE: Invalid API key. Check your Firebase config.');
  } else if (error.message.includes('project')) {
    console.error('🚨 ISSUE: Project not found. Check your project ID.');
  } else if (error.message.includes('network')) {
    console.error('🚨 ISSUE: Network error. Check your internet connection.');
  }
  
  // Create fallback objects to prevent app crashes
  auth = null;
  db = null;
  database = null;
  storage = null;
  analytics = null;
  googleProvider = null;
}

// Export the initialized services
export { auth, db, database, storage, analytics, googleProvider, googleClientId };
export default app;