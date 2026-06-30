import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Upload, Camera, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import QRScanner from '../components/QRScanner';
import QRPartnerScanner from '../components/QRPartnerScanner';
import { requestCameraPermission } from '../utils/permissions';
import { useUser } from '../context/UserContext';
import { 
  signUpFemaleWithEmail, 
  signInFemaleWithEmail, 
  signInFemaleWithGoogle,
  signInWithOneTap,
  signInMaleWithPartnerCode,
  getUserData
} from '../services/authService';

const Login = () => {
  const navigate = useNavigate();
  const [isMale, setIsMale] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showPartnerQRScanner, setShowPartnerQRScanner] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [generatedCode, setGeneratedCode] = useState(null);

  // ── Google profile completion step (new users only) ───────────────────────
  const [googleUser, setGoogleUser] = useState(null);      // Firebase user object
  const [googleProfileName, setGoogleProfileName] = useState('');
  const [showGoogleProfileStep, setShowGoogleProfileStep] = useState(false);
  const [googleProfileLoading, setGoogleProfileLoading] = useState(false);
  
  // Gender-specific color schemes
  const colorScheme = {
    female: {
      primary: 'cyra-luteal',
      secondary: 'cyra-text',
      accent: 'slate-600',
      bg: 'from-slate-50 to-blue-50',
      cardBg: 'bg-gradient-to-br from-slate-50/30 to-blue-50/30',
      buttonBg: 'bg-cyra-luteal hover:bg-cyra-luteal/90',
      buttonText: 'text-white',
      focusRing: 'focus:ring-cyra-luteal/50 focus:border-cyra-luteal',
      toggleActive: 'bg-cyra-luteal text-white shadow-sm',
      linkColor: 'text-cyra-luteal'
    },
    male: {
      primary: 'cyra-ovulation',
      secondary: 'cyra-follicular',
      accent: 'cyra-menstrual',
      bg: 'from-pink-50 to-orange-50',
      cardBg: 'bg-gradient-to-br from-pink-50/30 to-orange-50/30',
      buttonBg: 'bg-cyra-ovulation hover:bg-cyra-ovulation/90',
      buttonText: 'text-white',
      focusRing: 'focus:ring-cyra-ovulation/50 focus:border-cyra-ovulation',
      toggleActive: 'bg-cyra-ovulation text-white shadow-sm',
      linkColor: 'text-cyra-ovulation'
    }
  };

  const currentColors = isMale ? colorScheme.male : colorScheme.female;
  
  // Generate unique code for females - removed since it's now handled by Firebase
  const [femaleCode] = useState(() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  });
  
  // Form states
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    partnerCode: ''
  });

  // Detect if device is mobile
  useEffect(() => {
    const checkMobile = () => {
      const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 768;
      setIsMobile(isMobileDevice);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    // Request notification permission on component mount
    const requestNotificationPermission = async () => {
      if ('Notification' in window && Notification.permission === 'default') {
        try {
          const permission = await Notification.requestPermission();
          console.log('Notification permission:', permission);
        } catch (error) {
          console.error('Error requesting notification permission:', error);
        }
      }
    };

    requestNotificationPermission();
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Request camera permission when switching to male mode on mobile
  useEffect(() => {
    const requestCameraPermissionForMale = async () => {
      if (isMale && isMobile) {
        try {
          const result = await requestCameraPermission();
          if (result.granted) {
            // Stop the stream immediately as we just needed permission
            if (result.stream) {
              result.stream.getTracks().forEach(track => track.stop());
            }
          }
        } catch (error) {
          console.error('Error requesting camera permission:', error);
        }
      }
    };

    // Request permission after a short delay
    if (isMale && isMobile) {
      const timer = setTimeout(requestCameraPermissionForMale, 500);
      return () => clearTimeout(timer);
    }
  }, [isMale, isMobile]);

  const handleQRScan = (code) => {
    setFormData({
      ...formData,
      partnerCode: code
    });
    setShowQRScanner(false);
  };

  const handlePartnerQRScan = (qrData, verificationData) => {
    // QR data contains the partner code
    setFormData({
      ...formData,
      partnerCode: verificationData.partnerCode
    });
    setShowPartnerQRScanner(false);
  };

  const handlePartnerQRError = (error) => {
    setError(error);
    setShowPartnerQRScanner(false);
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // In a real app, you would process the QR code from the image
      // For demo purposes, we'll simulate extracting a code
      setTimeout(() => {
        const mockExtractedCode = 'A7K9M2X5';
        setFormData({
          ...formData,
          partnerCode: mockExtractedCode
        });
        alert(`QR Code extracted: ${mockExtractedCode}`);
      }, 1000);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      if (isMale) {
        // Male login with partner code
        if (!formData.partnerCode) {
          setError('Please enter your partner\'s connection code');
          setIsLoading(false);
          return;
        }
        
        if (!formData.name.trim()) {
          setError('Please enter your name');
          setIsLoading(false);
          return;
        }
        
        const result = await signInMaleWithPartnerCode(formData.name.trim(), formData.partnerCode.toUpperCase());
        
        if (result.error) {
          setError(result.error);
        } else {
          // Fetch user data from Firestore to check if onboarding is needed
          const { data: userData } = await getUserData(result.user.uid);
          
          // Check if female user needs onboarding
          if (userData && !userData.lastPeriodStart) {
            navigate('/onboarding');
          } else {
            navigate('/home');
          }
        }
      } else {
        // Female login/signup
        let result;
        if (isSignUp) {
          if (!formData.name.trim()) {
            setError('Please enter your name');
            setIsLoading(false);
            return;
          }
          
          result = await signUpFemaleWithEmail(formData.email, formData.password, {
            name: formData.name.trim()
          });
          
          if (result.partnerCode) {
            setGeneratedCode(result.partnerCode);
          }
        } else {
          result = await signInFemaleWithEmail(formData.email, formData.password);
          
          // If user doesn't exist, suggest creating account
          if (result.error && result.error.includes('Invalid email or password')) {
            setError('Account not found. Would you like to create a new account instead?');
            // Auto-switch to sign up mode after a delay
            setTimeout(() => {
              setIsSignUp(true);
              setError('Switched to sign-up mode. Please enter your name and try again.');
            }, 2000);
            setIsLoading(false);
            return;
          }
        }
        
        if (result.error) {
          setError(result.error);
        } else {
          // Fetch user data from Firestore to check if onboarding is needed
          const { data: userData } = await getUserData(result.user.uid);
          
          // Check if female user needs onboarding
          if (userData && !userData.lastPeriodStart) {
            navigate('/onboarding');
          } else {
            navigate('/home');
          }
        }
      }
    } catch (error) {
      console.error('Authentication error:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Shared post-Google-auth routing logic
  const handlePostGoogleAuth = async (result) => {
    if (result.error) {
      setError(result.error);
      return;
    }
    if (result.partnerCode) setGeneratedCode(result.partnerCode);

    const { data: userData } = await getUserData(result.user.uid);

    // Existing user with cycle data → straight to home
    if (userData?.lastPeriodStart) {
      navigate('/home');
      return;
    }

    // Existing user without cycle data OR brand-new user:
    // Check authMethod to distinguish truly new Google sign-ups
    const isNewGoogleUser = userData?.authMethod === 'google_one_tap' ||
                            userData?.authMethod === 'google' ||
                            !userData?.lastPeriodStart;

    if (!userData || isNewGoogleUser) {
      // Show inline profile completion step
      setGoogleUser(result.user);
      setGoogleProfileName(result.user.displayName || '');
      setShowGoogleProfileStep(true);
    } else {
      navigate('/home');
    }
  };

  // Submit the inline Google profile form → then go to onboarding
  const handleGoogleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!googleProfileName.trim()) {
      setError('Please enter your name.');
      return;
    }
    setGoogleProfileLoading(true);
    setError('');
    try {
      // Update name in Firestore if it differs from Google display name
      if (googleUser && googleProfileName.trim() !== googleUser.displayName) {
        const { doc, updateDoc } = await import('firebase/firestore');
        const { db } = await import('../config/firebase');
        await updateDoc(doc(db, 'users', googleUser.uid), {
          name: googleProfileName.trim()
        });
      }
      navigate('/onboarding');
    } catch (err) {
      console.error('Profile update error:', err);
      // Navigate anyway — name update is non-critical
      navigate('/onboarding');
    } finally {
      setGoogleProfileLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setIsLoading(true);
    setError('');
    try {
      const result = await signInFemaleWithGoogle();
      await handlePostGoogleAuth(result);
    } catch (error) {
      console.error('Google authentication error:', error);
      setError('Google authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ── Google One Tap ──────────────────────────────────────────────────────────
  const handleOneTapCredential = useCallback(async (credentialResponse) => {
    setIsLoading(true);
    setError('');
    try {
      const result = await signInWithOneTap(credentialResponse);
      await handlePostGoogleAuth(result);
    } catch (err) {
      console.error('One Tap error:', err);
      setError('One Tap sign-in failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  // Initialise / cancel One Tap depending on login mode
  useEffect(() => {
    const clientId =
      import.meta.env.VITE_GOOGLE_CLIENT_ID ||
      'YOUR_GOOGLE_CLIENT_ID';

    const initOneTap = () => {
      if (!window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleOneTapCredential,
        auto_select: false,
        cancel_on_tap_outside: true,
        context: 'signin',
        itp_support: true,
      });

      if (isMale) {
        // Cancel the prompt if we're in Partner mode
        window.google.accounts.id.cancel();
        return;
      }

      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed()) {
          console.log('One Tap not displayed:', notification.getNotDisplayedReason());
        } else if (notification.isSkippedMoment()) {
          console.log('One Tap skipped:', notification.getSkippedReason());
        } else if (notification.isDismissedMoment()) {
          console.log('One Tap dismissed:', notification.getDismissedReason());
        }
      });
    };

    // ── Strategy 1: GSI already loaded (cached / fast connection) ──────────────
    if (window.google?.accounts?.id) {
      initOneTap();
    } else {
      // ── Strategy 2: Register onGoogleLibraryLoad — fired by GSI the instant
      //    the script finishes executing, guaranteed to work on every refresh. ──
      window.onGoogleLibraryLoad = initOneTap;
    }

    // Cleanup: cancel prompt and remove our callback when component unmounts
    // or when isMale / handleOneTapCredential changes.
    return () => {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.cancel();
      }
      if (window.onGoogleLibraryLoad === initOneTap) {
        window.onGoogleLibraryLoad = null;
      }
    };
  }, [isMale, handleOneTapCredential]);

  return (
    <div className={`min-h-screen bg-gradient-to-br ${currentColors.bg} dark:from-slate-900 dark:to-slate-800 flex items-center justify-center px-6 py-8 transition-all duration-500`}>

      {/* ── Google Profile Completion Step (new Google users only) ───────────── */}
      {showGoogleProfileStep && (
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-serif font-bold text-cyra-text dark:text-slate-100 mb-2">Cyra</h1>
            <p className="text-cyra-muted dark:text-slate-400 text-sm">Almost there — let's set up your profile</p>
          </div>

          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl p-8 shadow-lg border border-white/20 dark:border-slate-700">
            <div className="flex flex-col items-center mb-8">
              {googleUser?.photoURL ? (
                <img src={googleUser.photoURL} alt="Profile" className="w-20 h-20 rounded-full border-4 border-white shadow-lg mb-4" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-pink-400 to-purple-400 flex items-center justify-center text-white text-3xl font-bold shadow-lg mb-4">
                  {googleProfileName?.[0]?.toUpperCase() || '?'}
                </div>
              )}
              <h2 className="text-xl font-serif font-semibold text-cyra-text dark:text-slate-100">Welcome to Cyra! 🌸</h2>
              <p className="text-sm text-cyra-muted dark:text-slate-400 text-center mt-1">
                Confirm your name before we set up your cycle tracking
              </p>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-5">
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}

            <form onSubmit={handleGoogleProfileSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-cyra-text dark:text-slate-200 mb-2">Your Name</label>
                <input
                  id="google-profile-name"
                  type="text"
                  value={googleProfileName}
                  onChange={(e) => setGoogleProfileName(e.target.value)}
                  className="w-full px-4 py-3 bg-white/70 dark:bg-slate-700/70 backdrop-blur-sm border border-white/30 dark:border-slate-600 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-pink-400/50 focus:border-pink-400 transition-all duration-300"
                  placeholder="Enter your name"
                  required
                  autoFocus
                />
              </div>

              <div className="bg-pink-50 dark:bg-pink-900/20 border border-pink-200 dark:border-pink-800 rounded-xl p-4">
                <p className="text-xs text-pink-700 dark:text-pink-300">
                  ✨ Next, we'll ask a few quick questions to personalize your cycle tracking experience.
                </p>
              </div>

              <button
                type="submit"
                disabled={googleProfileLoading || !googleProfileName.trim()}
                className="w-full py-3 px-6 rounded-xl font-medium text-white bg-gradient-to-r from-pink-400 to-purple-400 hover:from-pink-500 hover:to-purple-500 transition-all active:scale-95 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {googleProfileLoading ? 'Setting up...' : 'Continue to Setup →'}
              </button>

              <button
                type="button"
                onClick={() => setShowGoogleProfileStep(false)}
                className="w-full py-2 text-sm text-cyra-muted hover:text-cyra-text transition-colors"
              >
                ← Back to sign in
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Normal Login / Sign-up UI ─────────────────────────────────────────── */}
      {!showGoogleProfileStep && (
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-serif font-bold text-cyra-text dark:text-slate-100 mb-2">Cyra</h1>
            <p className="text-cyra-muted dark:text-slate-400 text-sm">
              {isMale ? "Support your partner's journey" : 'Your cycle, your way'}
            </p>
          </div>

          {/* Gender Toggle */}
          <div className={`${currentColors.cardBg} backdrop-blur-sm rounded-2xl p-1 mb-8 shadow-sm border border-white/20 transition-all duration-500`}>
            <div className="relative flex">
              <button
                onClick={() => { setIsMale(false); setFormData({ email: '', password: '', name: '' }); }}
                className={`flex-1 py-3 px-6 rounded-xl font-medium transition-all duration-300 ${!isMale ? colorScheme.female.toggleActive : 'text-cyra-muted hover:text-cyra-text'}`}
              >
                Female
              </button>
              <button
                onClick={() => { setIsMale(true); setFormData({ email: '', password: '', name: '' }); }}
                className={`flex-1 py-3 px-6 rounded-xl font-medium transition-all duration-300 ${isMale ? colorScheme.male.toggleActive : 'text-cyra-muted hover:text-cyra-text'}`}
              >
                Partner
              </button>
            </div>
          </div>

          {/* Main Card */}
          <div className={`${currentColors.cardBg} dark:bg-slate-800/80 backdrop-blur-sm rounded-3xl p-8 shadow-lg border border-white/20 dark:border-slate-700 transition-all duration-500`}>
            <div className="mb-6">
              <h2 className="text-xl font-serif font-semibold text-cyra-text dark:text-slate-100 mb-2">
                {isSignUp ? 'Create Account' : 'Welcome Back'}
              </h2>
              <p className="text-cyra-muted dark:text-slate-400 text-sm">
                {isMale
                  ? (isSignUp ? 'Join as a supportive partner' : 'Sign in to support your partner')
                  : (isSignUp ? 'Start tracking your cycle' : 'Continue your journey')}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Error Message */}
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}

              {/* Name field */}
              {(isSignUp || isMale) && (
                <div>
                  <label className="block text-sm font-medium text-cyra-text dark:text-slate-200 mb-2">
                    {isMale ? 'Your Name' : 'Full Name'}
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 bg-white/70 dark:bg-slate-700/70 backdrop-blur-sm border border-white/30 dark:border-slate-600 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 ${currentColors.focusRing} transition-all duration-300`}
                    placeholder={isMale ? 'Enter your name' : 'Enter your full name'}
                    required
                  />
                </div>
              )}

              {/* Email - Female only */}
              {!isMale && (
                <div>
                  <label className="block text-sm font-medium text-cyra-text mb-2">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 bg-white/70 backdrop-blur-sm border border-white/30 rounded-xl focus:outline-none focus:ring-2 ${currentColors.focusRing} transition-all duration-300`}
                    placeholder="Enter your email"
                    required
                  />
                </div>
              )}

              {/* Password - Female only */}
              {!isMale && (
                <div>
                  <label className="block text-sm font-medium text-cyra-text mb-2">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 pr-12 bg-white/70 backdrop-blur-sm border border-white/30 rounded-xl focus:outline-none focus:ring-2 ${currentColors.focusRing} transition-all duration-300`}
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-cyra-muted hover:text-cyra-text transition-colors"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>
              )}

              {/* QR Code for Female Sign Up */}
              {!isMale && isSignUp && (
                <div className="border-t border-cyra-muted/10 pt-6 space-y-4">
                  <label className="block text-sm font-medium text-cyra-text mb-2">Your Partner Connection Code</label>
                  <p className="text-xs text-cyra-muted mb-4">Share this with your partner so they can connect</p>
                  <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-white/30 text-center">
                    <span className="font-mono text-2xl font-bold text-cyra-text tracking-widest">{generatedCode || femaleCode}</span>
                  </div>
                  <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 border border-white/30">
                    <div className="flex justify-center">
                      <div className="bg-white p-4 rounded-xl border border-cyra-muted/20">
                        <QRCodeSVG
                          value={`https://cyra.app/link/${generatedCode || femaleCode}`}
                          size={150}
                          bgColor="#FFFFFF"
                          fgColor="#2C2C2A"
                          level="M"
                          marginSize={4}
                        />
                      </div>
                    </div>
                    <p className="text-xs text-cyra-muted text-center mt-3">Your partner can scan this QR code to connect</p>
                  </div>
                </div>
              )}

              {/* Partner Code - Male only */}
              {isMale && (
                <div className="border-t border-cyra-muted/10 pt-6 space-y-4">
                  <label className="block text-sm font-medium text-cyra-text mb-2">Partner Connection Code</label>
                  <input
                    type="text"
                    name="partnerCode"
                    value={formData.partnerCode}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 bg-white/70 backdrop-blur-sm border border-white/30 rounded-xl focus:outline-none focus:ring-2 ${currentColors.focusRing} transition-all duration-300 font-mono text-center tracking-widest`}
                    placeholder="Enter partner code"
                    maxLength={20}
                  />
                  <p className="text-xs text-cyra-muted text-center">Enter the code your partner shared with you</p>
                  <div className="flex space-x-3">
                    {isMobile ? (
                      <button
                        type="button"
                        onClick={() => setShowPartnerQRScanner(true)}
                        className="flex-1 flex items-center justify-center space-x-2 py-3 px-4 bg-white/70 backdrop-blur-sm border border-white/30 rounded-xl hover:bg-white/90 transition-all duration-300"
                      >
                        <Camera size={20} className="text-cyra-muted" />
                        <span className="text-sm font-medium text-cyra-text">Scan QR Code</span>
                      </button>
                    ) : (
                      <label className="flex-1 flex items-center justify-center space-x-2 py-3 px-4 bg-white/70 backdrop-blur-sm border border-white/30 rounded-xl hover:bg-white/90 transition-all duration-300 cursor-pointer">
                        <Upload size={20} className="text-cyra-muted" />
                        <span className="text-sm font-medium text-cyra-text">Upload QR Image</span>
                        <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                      </label>
                    )}
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-3 px-6 rounded-xl font-medium ${currentColors.buttonText} transition-all active:scale-95 shadow-sm ${currentColors.buttonBg} ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {isLoading ? 'Please wait...' : (isMale ? 'Join as Partner' : (isSignUp ? 'Create Account' : 'Sign In'))}
              </button>

              {/* Google Sign-in - Female only */}
              {!isMale && (
                <>
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-cyra-muted/20"></div>
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="bg-cyra-card px-3 text-cyra-muted">or continue with</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleAuth}
                    disabled={isLoading}
                    className={`w-full flex items-center justify-center space-x-3 py-3 px-6 bg-white/90 backdrop-blur-sm border border-white/40 rounded-xl hover:bg-white transition-all duration-300 shadow-sm ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    <span className="font-medium text-cyra-text">Continue with Google</span>
                  </button>

                  <div
                    id="g_id_onload"
                    data-client_id={import.meta.env.VITE_GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID'}
                    data-context="signin"
                    data-ux_mode="popup"
                    data-auto_select="false"
                    data-itp_support="true"
                    style={{ display: 'none' }}
                  />
                </>
              )}
            </form>

            {/* Toggle Sign Up / Sign In */}
            {!isMale && (
              <div className="mt-8 text-center">
                <p className="text-sm text-cyra-muted">
                  {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                  <button
                    onClick={() => setIsSignUp(!isSignUp)}
                    className={`font-medium hover:underline ${currentColors.linkColor}`}
                  >
                    {isSignUp ? 'Sign In' : 'Sign Up'}
                  </button>
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="text-center mt-8">
            <p className="text-xs text-cyra-muted">By continuing, you agree to our Terms of Service and Privacy Policy</p>
          </div>
        </div>
      )}

      {/* QR Scanner Modal */}
      <QRScanner
        isOpen={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        onScan={handleQRScan}
      />

      {/* Partner QR Scanner Modal */}
      <QRPartnerScanner
        isOpen={showPartnerQRScanner}
        onClose={() => setShowPartnerQRScanner(false)}
        onScanSuccess={handlePartnerQRScan}
        onScanError={handlePartnerQRError}
      />
    </div>
  );
};

export default Login;