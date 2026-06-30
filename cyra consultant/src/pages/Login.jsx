import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider, db } from '../config/firebase';
import { collection, addDoc } from 'firebase/firestore';
import GoogleSignupModal from '../components/GoogleSignupModal';

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showGoogleSignup, setShowGoogleSignup] = useState(false);
  const [googleUserData, setGoogleUserData] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Get registered doctor data from localStorage
    const registeredDoctor = localStorage.getItem('doctor_registration');
    
    if (!registeredDoctor) {
      setError('No account found. Please register first.');
      return;
    }

    const doctorData = JSON.parse(registeredDoctor);
    
    // Simple validation - In real app, this would be done via backend/Firebase
    if (formData.email === doctorData.email && formData.password === 'doctor123') {
      // Set login session
      localStorage.setItem('doctor_logged_in', 'true');
      // Force page reload to update App.jsx state
      window.location.reload();
    } else {
      setError('Invalid email or password');
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Check if doctor is already registered
      const registeredDoctor = localStorage.getItem('doctor_registration');
      
      if (registeredDoctor) {
        const doctorData = JSON.parse(registeredDoctor);
        
        // Check if this Google account is already registered
        if (doctorData.email === user.email || doctorData.googleId === user.uid) {
          // Existing user - login directly
          localStorage.setItem('doctor_logged_in', 'true');
          window.location.reload();
          return;
        }
      }
      
      // New user - show signup modal
      setGoogleUserData({
        email: user.email,
        name: user.displayName || user.email,
        googleId: user.uid,
      });
      setShowGoogleSignup(true);
    } catch (error) {
      console.error('Google sign-in error:', error);
      setError('Google sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignupSubmit = async (additionalData) => {
    if (!googleUserData) return;
    
    const doctorData = {
      name: googleUserData.name,
      email: googleUserData.email,
      googleId: googleUserData.googleId,
      specialty: additionalData.specialization,
      qualification: `${additionalData.specialization} Specialist`,
      experience: `${additionalData.experience} years`,
      registrationNumber: additionalData.licenseNumber,
      languages: ['English', 'Hindi'],
      location: 'India',
      phone: additionalData.phone,
      about: `Experienced ${additionalData.specialization} with ${additionalData.experience} years of practice. Specialized in women's health and reproductive medicine.`,
      rating: 5.0,
      reviews: 0,
      image: '👩‍⚕️',
      availability: 'Available Today',
      consultationFee: 500,
      status: 'active',
      registeredAt: new Date().toISOString(),
    };
    
    try {
      // Save to Firebase
      const docRef = await addDoc(collection(db, 'doctors'), doctorData);
      console.log('Doctor saved to Firebase with ID:', docRef.id);
      
      // Save to localStorage for login
      localStorage.setItem('doctor_registration', JSON.stringify(doctorData));
      localStorage.setItem('doctor_logged_in', 'true');
      
      // Close modal and reload
      setShowGoogleSignup(false);
      window.location.reload();
    } catch (error) {
      console.error('Error saving doctor to Firebase:', error);
      // Still save to localStorage as fallback
      localStorage.setItem('doctor_registration', JSON.stringify(doctorData));
      localStorage.setItem('doctor_logged_in', 'true');
      setShowGoogleSignup(false);
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">
            👩‍⚕️
          </div>
          <h1 className="text-3xl font-serif font-bold text-gray-900 mb-2">
            Doctor Login
          </h1>
          <p className="text-gray-600">
            Sign in to access your dashboard
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="doctor@example.com"
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="Enter your password"
                  className="w-full pl-12 pr-12 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <Eye className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                />
                <span className="text-sm text-gray-600">Remember me</span>
              </label>
              <a href="#" className="text-sm text-purple-600 font-semibold hover:text-purple-700">
                Forgot Password?
              </a>
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 bg-gradient-to-r from-purple-500 to-purple-600 text-white py-4 rounded-2xl font-semibold text-lg hover:from-purple-600 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <LogIn className="w-5 h-5" />
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
          </button>

          {/* Divider */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>
          </div>

          {/* Google Sign In Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full mt-6 flex items-center justify-center py-4 px-4 border border-gray-300 rounded-2xl shadow-sm bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Sign in with Google
          </button>

          {/* Demo Credentials */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <p className="text-xs font-semibold text-blue-900 mb-2">Demo Credentials:</p>
            <p className="text-xs text-blue-700">
              Email: Use your registered email<br />
              Password: doctor123
            </p>
          </div>
        </form>

        {/* Register Link */}
        <p className="text-center text-sm text-gray-600 mt-6">
          Don't have an account?{' '}
          <button
            onClick={() => navigate('/register')}
            className="text-purple-600 font-semibold hover:text-purple-700"
          >
            Register here
          </button>
        </p>
      </div>

      {/* Google Signup Modal */}
      {googleUserData && (
        <GoogleSignupModal
          isOpen={showGoogleSignup}
          onClose={() => {
            setShowGoogleSignup(false);
            setGoogleUserData(null);
          }}
          onSubmit={handleGoogleSignupSubmit}
          email={googleUserData.email}
          name={googleUserData.name}
        />
      )}
    </div>
  );
};

export default Login;
