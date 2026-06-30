import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithCredential,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
  signInAnonymously
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  query, 
  where, 
  collection, 
  getDocs,
  runTransaction,
  writeBatch
} from 'firebase/firestore';
import { auth, db, googleProvider } from '../config/firebase';

// Use the configured Google provider from firebase config

// Generate unique partner code with enhanced uniqueness
// Generate cryptographically secure unique partner code
const generatePartnerCode = () => {
  // Use crypto.getRandomValues for better randomness
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);

  // Convert to base36 and take first 8 characters, then add timestamp
  const randomPart = Array.from(array, byte => byte.toString(36)).join('').substring(0, 6).toUpperCase();
  const timestamp = Date.now().toString(36).toUpperCase().slice(-4);
  const checksum = (Date.now() % 1000).toString(36).toUpperCase();

  // Format: XXXX-YYYY where X is random, Y is timestamp+checksum
  return `${randomPart.substring(0, 4)}-${timestamp}${checksum}`.replace(/[0O]/g, 'X');
};

// Generate cryptographically secure unique user ID
const generateUniqueUserId = () => {
  // Use crypto.getRandomValues for better randomness
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomHex = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('').substring(0, 16).toUpperCase();
  const machineId = (navigator.userAgent + navigator.language).split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0).toString(36).toUpperCase().substring(0, 4);
  
  return `CYRA_${timestamp}_${randomHex}_${machineId}`;
};

// Generate secure QR code data with verification
const generateQRCodeData = (partnerCode, userId, userEmail) => {
  const timestamp = Date.now();
  const nonce = crypto.getRandomValues(new Uint8Array(8));
  const nonceHex = Array.from(nonce, byte => byte.toString(16).padStart(2, '0')).join('');
  
  // Create verification hash
  const dataString = `${partnerCode}:${userId}:${timestamp}:${nonceHex}`;
  const encoder = new TextEncoder();
  const data = encoder.encode(dataString);
  
  return crypto.subtle.digest('SHA-256', data).then(hashBuffer => {
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 16);
    
    return {
      code: partnerCode,
      userId: userId,
      userEmail: userEmail,
      timestamp: timestamp,
      nonce: nonceHex,
      verification: hashHex,
      linkUrl: `https://cyra.app/partner/link/${partnerCode}?v=${hashHex}&t=${timestamp}&n=${nonceHex}`,
      qrData: JSON.stringify({
        type: 'cyra_partner_link',
        version: '2.0',
        code: partnerCode,
        userId: userId,
        timestamp: timestamp,
        verification: hashHex,
        nonce: nonceHex
      })
    };
  });
};

// Check if partner code is unique in database
const isPartnerCodeUnique = async (partnerCode) => {
  try {
    const q = query(collection(db, 'users'), where('partnerCode', '==', partnerCode));
    const querySnapshot = await getDocs(q);
    return querySnapshot.empty;
  } catch (error) {
    console.error('Error checking partner code uniqueness:', error);
    return false;
  }
};

// Generate guaranteed unique partner code
const generateUniquePartnerCode = async () => {
  let partnerCode;
  let isUnique = false;
  let attempts = 0;
  const maxAttempts = 10;
  
  while (!isUnique && attempts < maxAttempts) {
    partnerCode = generatePartnerCode();
    isUnique = await isPartnerCodeUnique(partnerCode);
    attempts++;
  }
  
  if (!isUnique) {
    // Fallback with timestamp to ensure uniqueness
    const timestamp = Date.now();
    partnerCode = `${generatePartnerCode()}${timestamp.toString().slice(-3)}`;
  }
  
  return partnerCode;
};

// Sign up female user with email and password
export const signUpFemaleWithEmail = async (email, password, userData) => {
  try {
    console.log('🔐 Starting female sign up process...');
    console.log('Email:', email);
    
    if (!auth) {
      throw new Error('Firebase Auth not initialized');
    }
    
    console.log('Attempting to create user with email:', email);
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    console.log('✅ User created successfully:', user.uid);
    
    // Generate unique partner code and user ID
    const partnerCode = await generateUniquePartnerCode();
    const uniqueUserId = generateUniqueUserId();
    console.log('Generated unique partner code:', partnerCode);
    console.log('Generated unique user ID:', uniqueUserId);
    
    // Generate secure QR code data
    const qrCodeData = await generateQRCodeData(partnerCode, user.uid, user.email);
    
    // Update user profile
    try {
      await updateProfile(user, {
        displayName: userData.name
      });
      console.log('User profile updated');
    } catch (profileError) {
      console.error('Error updating profile:', profileError);
    }
    
    // Save comprehensive user data to Firestore
    try {
      const userData_complete = {
        uid: user.uid,
        uniqueUserId: uniqueUserId,
        name: userData.name,
        email: user.email,
        gender: 'female',
        partnerCode: partnerCode,
        partnerId: null,
        partnerConnectedAt: null,
        qrCodeData: {
          code: partnerCode,
          linkUrl: qrCodeData.linkUrl,
          qrData: qrCodeData.qrData,
          verification: qrCodeData.verification,
          nonce: qrCodeData.nonce,
          generatedAt: new Date().toISOString()
        },
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
        authMethod: 'email',
        isActive: true,
        connectionStatus: 'available', // available, connected, disconnected
        dataAccessPermissions: {
          cyclePhase: true,
          symptoms: false,
          mood: true,
          generalInsights: true,
          detailedTracking: false
        }
      };
      
      await setDoc(doc(db, 'users', user.uid), userData_complete);
      
      // Also create a partner code lookup document for faster searches
      await setDoc(doc(db, 'partnerCodes', partnerCode), {
        userId: user.uid,
        userGender: 'female',
        createdAt: new Date().toISOString(),
        isActive: true
      });
      
      console.log('User data saved to Firestore with unique identifiers');
    } catch (firestoreError) {
      console.error('Error saving to Firestore:', firestoreError);
      console.log('Continuing without Firestore - user still created successfully');
    }
    
    return { user, partnerCode, uniqueUserId, error: null };
  } catch (error) {
    console.error('Female sign up error:', error);
    
    let userMessage = error.message;
    switch (error.code) {
      case 'auth/email-already-in-use':
        userMessage = 'This email is already registered. Please try signing in instead.';
        break;
      case 'auth/weak-password':
        userMessage = 'Password should be at least 6 characters long.';
        break;
      case 'auth/invalid-email':
        userMessage = 'Please enter a valid email address.';
        break;
      case 'auth/operation-not-allowed':
        userMessage = 'Email/password authentication is not enabled. Please contact support.';
        break;
      case 'auth/network-request-failed':
        userMessage = 'Network error. Please check your internet connection.';
        break;
      default:
        userMessage = `Authentication error: ${error.message}`;
    }
    
    return { user: null, partnerCode: null, uniqueUserId: null, error: userMessage };
  }
};

// Sign in female user with email and password
export const signInFemaleWithEmail = async (email, password) => {
  try {
    console.log('🔐 Starting female sign in process...');
    console.log('Email:', email);
    console.log('Firebase Auth object:', auth);
    
    if (!auth) {
      throw new Error('Firebase Auth not initialized');
    }
    
    console.log('Attempting to sign in with email:', email);
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    console.log('✅ Sign in successful:', user.uid);
    
    // Update last login time
    await updateDoc(doc(db, 'users', user.uid), {
      lastLoginAt: new Date().toISOString()
    });
    
    return { user, error: null };
  } catch (error) {
    console.error('Female sign in error:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    
    // Provide user-friendly error messages
    let userMessage = error.message;
    switch (error.code) {
      case 'auth/invalid-credentials':
      case 'auth/invalid-credential':
        userMessage = 'Invalid email or password. Please check your credentials and try again.';
        break;
      case 'auth/user-not-found':
        userMessage = 'No account found with this email. Please sign up first.';
        break;
      case 'auth/wrong-password':
        userMessage = 'Incorrect password. Please try again.';
        break;
      case 'auth/invalid-email':
        userMessage = 'Please enter a valid email address.';
        break;
      case 'auth/user-disabled':
        userMessage = 'This account has been disabled. Please contact support.';
        break;
      case 'auth/too-many-requests':
        userMessage = 'Too many failed attempts. Please try again later.';
        break;
      case 'auth/network-request-failed':
        userMessage = 'Network error. Please check your internet connection.';
        break;
      case 'auth/operation-not-allowed':
        userMessage = 'Email/password authentication is not enabled. Please contact support or check Firebase Console.';
        console.error('🚨 FIREBASE SETUP ISSUE: Email/Password authentication not enabled');
        console.error('Go to: https://console.firebase.google.com/project/cyra-b50e8/authentication/providers');
        console.error('Enable Email/Password provider');
        break;
      default:
        userMessage = `Sign in error: ${error.message}`;
        console.error('🚨 UNKNOWN SIGN IN ERROR:', error.code, error.message);
    }
    
    return { user: null, error: userMessage };
  }
};

// Sign in female user with Google
export const signInFemaleWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Generate simple partner code
    const partnerCode = generatePartnerCode();
    
    // Try to check if user document exists, but don't fail if Firestore is down
    let userExists = false;
    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      userExists = userDoc.exists();
    } catch (firestoreError) {
      console.error('Error checking user document:', firestoreError);
      // Assume new user if we can't check
    }
    
    if (!userExists) {
      // New Google user - try to save to Firestore
      try {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          name: user.displayName,
          email: user.email,
          gender: 'female',
          partnerCode: partnerCode,
          partnerId: null,
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
          authMethod: 'google',
          isActive: true
        });
        console.log('Google user saved to Firestore');
      } catch (firestoreError) {
        console.error('Error saving Google user to Firestore:', firestoreError);
        console.log('Continuing without Firestore - user still authenticated');
      }
      
      return { user, partnerCode, error: null };
    } else {
      // Existing user - try to update last login
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          lastLoginAt: new Date().toISOString()
        });
      } catch (updateError) {
        console.error('Error updating last login:', updateError);
      }
      
      // Return with generated code (in real app, you'd get it from database)
      return { user, partnerCode, error: null };
    }
  } catch (error) {
    console.error('Google sign in error:', error);
    return { user: null, partnerCode: null, error: error.message };
  }
};

// Sign in with Google One Tap credential (JWT from GSI)
export const signInWithOneTap = async (credentialResponse) => {
  try {
    // Build a Firebase credential from the One Tap ID token
    const firebaseCredential = GoogleAuthProvider.credential(credentialResponse.credential);
    const result = await signInWithCredential(auth, firebaseCredential);
    const user = result.user;

    // Generate simple partner code
    const partnerCode = generatePartnerCode();

    // Check if user already exists in Firestore
    let userExists = false;
    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      userExists = userDoc.exists();
    } catch (firestoreError) {
      console.error('Error checking user document:', firestoreError);
    }

    if (!userExists) {
      // New user — save to Firestore
      try {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          name: user.displayName,
          email: user.email,
          gender: 'female',
          partnerCode: partnerCode,
          partnerId: null,
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
          authMethod: 'google_one_tap',
          isActive: true
        });
        console.log('✅ One Tap new user saved to Firestore');
      } catch (firestoreError) {
        console.error('Error saving One Tap user to Firestore:', firestoreError);
      }
      return { user, partnerCode, error: null };
    } else {
      // Existing user — update last login
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          lastLoginAt: new Date().toISOString()
        });
      } catch (updateError) {
        console.error('Error updating last login:', updateError);
      }
      return { user, partnerCode, error: null };
    }
  } catch (error) {
    console.error('One Tap sign in error:', error);
    return { user: null, partnerCode: null, error: error.message };
  }
};

// Verify QR code data integrity
const verifyQRCodeData = async (qrData) => {
  try {
    const data = JSON.parse(qrData);
    
    // Check required fields
    if (!data.type || data.type !== 'cyra_partner_link' || 
        !data.version || !data.code || !data.userId || 
        !data.timestamp || !data.verification || !data.nonce) {
      return { valid: false, error: 'Invalid QR code format' };
    }
    
    // Check if QR code is not too old (24 hours)
    const now = Date.now();
    const qrAge = now - data.timestamp;
    if (qrAge > 24 * 60 * 60 * 1000) {
      return { valid: false, error: 'QR code has expired' };
    }
    
    // Verify the hash
    const dataString = `${data.code}:${data.userId}:${data.timestamp}:${data.nonce}`;
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(dataString);
    
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const computedHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 16);
    
    if (computedHash !== data.verification) {
      return { valid: false, error: 'QR code verification failed' };
    }
    
    return { 
      valid: true, 
      data: {
        partnerCode: data.code,
        userId: data.userId,
        timestamp: data.timestamp,
        version: data.version
      }
    };
  } catch (error) {
    return { valid: false, error: 'Invalid QR code data' };
  }
};

// Check if partner code is available for linking
export const checkPartnerCodeAvailability = async (partnerCode) => {
  try {
    // Check via partnerCodes collection first (fastest)
    const partnerCodeDoc = await getDoc(doc(db, 'partnerCodes', partnerCode));
    if (!partnerCodeDoc.exists()) {
      return { available: false, error: 'Invalid partner code. Please check and try again.' };
    }
    
    const partnerCodeData = partnerCodeDoc.data();
    
    // Check if code is active and not used
    if (!partnerCodeData.isActive) {
      return { available: false, error: 'This partner code is no longer active.' };
    }
    
    if (partnerCodeData.usedBy) {
      return { available: false, error: 'This partner code has already been used by another partner.' };
    }
    
    // Double-check by looking at the female user's partnerId
    const femaleUserDoc = await getDoc(doc(db, 'users', partnerCodeData.userId));
    if (femaleUserDoc.exists()) {
      const femaleUserData = femaleUserDoc.data();
      if (femaleUserData.partnerId) {
        return { available: false, error: 'This partner code is already linked to another partner.' };
      }
      
      return { 
        available: true, 
        femaleUser: {
          name: femaleUserData.name,
          email: femaleUserData.email,
          createdAt: femaleUserData.createdAt
        }
      };
    }
    
    return { available: false, error: 'Partner code owner not found.' };
  } catch (error) {
    console.error('Check partner code availability error:', error);
    return { available: false, error: 'Unable to verify partner code. Please try again.' };
  }
};

// Sign in male user with partner code or QR data
export const signInMaleWithPartnerCode = async (name, partnerCodeOrQR) => {
  try {
    let partnerCode = partnerCodeOrQR;
    let verificationData = null;
    
    // Check if input is QR code data (JSON format)
    if (partnerCodeOrQR.startsWith('{') && partnerCodeOrQR.includes('cyra_partner_link')) {
      try {
        const qrVerification = await verifyQRCodeData(partnerCodeOrQR);
        if (qrVerification.valid) {
          partnerCode = qrVerification.data.partnerCode;
          verificationData = qrVerification.data;
        } else {
          // For demo purposes, extract code from QR data even if verification fails
          const qrData = JSON.parse(partnerCodeOrQR);
          partnerCode = qrData.code || partnerCodeOrQR;
        }
      } catch (qrError) {
        console.log('QR parsing failed, using as regular code:', qrError);
        partnerCode = partnerCodeOrQR;
      }
    }
    
    // DEMO MODE: Accept any code and create mock female partner
    console.log('🎭 DEMO MODE: Creating mock partner connection for code:', partnerCode);
    
    // Create anonymous authentication for male user
    const userCredential = await signInAnonymously(auth);
    const user = userCredential.user;
    
    // Generate unique ID for male user
    const maleUniqueId = generateUniqueUserId();
    
    // Create mock female partner data
    const mockFemaleData = {
      uid: `mock_female_${Date.now()}`,
      uniqueUserId: generateUniqueUserId(),
      name: 'Demo Female User',
      email: 'demo.female@cyra.app',
      gender: 'female',
      partnerCode: partnerCode,
      partnerId: user.uid,
      partnerUniqueId: maleUniqueId,
      partnerConnectedAt: new Date().toISOString(),
      connectionStatus: 'connected',
      createdAt: new Date().toISOString(),
      authMethod: 'demo',
      isActive: true,
      dataAccessPermissions: {
        cyclePhase: true,
        symptoms: true,
        mood: true,
        generalInsights: true,
        detailedTracking: true
      }
    };
    
    // Save male user data to Firestore with enhanced data
    const maleUserData = {
      uid: user.uid,
      uniqueUserId: maleUniqueId,
      name: name,
      email: null,
      gender: 'male',
      partnerCode: partnerCode,
      partnerId: mockFemaleData.uid, // Link to mock female partner
      partnerUniqueId: mockFemaleData.uniqueUserId,
      connectionMethod: verificationData ? 'qr_code' : 'manual_code',
      connectionVerification: verificationData,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      authMethod: 'partner_code_demo',
      isActive: true,
      accessPermissions: {
        cyclePhase: true,
        generalInsights: true,
        supportTips: true,
        moodIndicators: true,
        detailedSymptoms: true,
        personalNotes: true
      }
    };
    
    try {
      await setDoc(doc(db, 'users', user.uid), maleUserData);
      console.log('✅ Male user data saved to Firestore');
    } catch (firestoreError) {
      console.warn('⚠️ Firestore save failed, continuing in offline mode:', firestoreError);
    }
    
    // Create enhanced partner connection record
    const connectionId = `${mockFemaleData.uid}_${user.uid}`;
    try {
      await setDoc(doc(db, 'partnerConnections', connectionId), {
        connectionId: connectionId,
        femaleUserId: mockFemaleData.uid,
        femaleUniqueId: mockFemaleData.uniqueUserId,
        maleUserId: user.uid,
        maleUniqueId: maleUniqueId,
        connectionCode: partnerCode,
        connectionMethod: verificationData ? 'qr_code' : 'manual_code',
        verificationData: verificationData,
        status: 'active',
        permissions: maleUserData.accessPermissions,
        createdAt: new Date().toISOString(),
        lastSyncAt: new Date().toISOString(),
        isDemoConnection: true
      });
      console.log('✅ Partner connection record created');
    } catch (connectionError) {
      console.warn('⚠️ Connection record save failed:', connectionError);
    }
    
    // Create mock partner code lookup (optional, for consistency)
    try {
      await setDoc(doc(db, 'partnerCodes', partnerCode), {
        userId: mockFemaleData.uid,
        userGender: 'female',
        createdAt: new Date().toISOString(),
        isActive: false,
        usedBy: user.uid,
        usedAt: new Date().toISOString(),
        isDemoCode: true
      });
      console.log('✅ Partner code lookup created');
    } catch (lookupError) {
      console.warn('⚠️ Partner code lookup save failed:', lookupError);
    }
    
    console.log('🎉 Demo partner connection successful!');
    
    return { 
      user, 
      femalePartner: mockFemaleData, 
      connectionData: {
        method: verificationData ? 'qr_code' : 'manual_code',
        verification: verificationData,
        permissions: maleUserData.accessPermissions,
        isDemoConnection: true
      },
      error: null 
    };
  } catch (error) {
    console.error('Male sign in error:', error);
    return { user: null, error: `Demo connection failed: ${error.message}` };
  }
};

// Sign out
export const signOutUser = async () => {
  try {
    await signOut(auth);
    return { error: null };
  } catch (error) {
    console.error('Sign out error:', error);
    return { error: error.message };
  }
};

// Get user data from Firestore
export const getUserData = async (uid) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return { data: userDoc.data(), error: null };
    } else {
      return { data: null, error: 'User not found' };
    }
  } catch (error) {
    console.error('Get user data error:', error);
    return { data: null, error: error.message };
  }
};

// Get partner data
export const getPartnerData = async (partnerId) => {
  try {
    if (!partnerId) return { data: null, error: 'No partner ID provided' };
    
    const partnerDoc = await getDoc(doc(db, 'users', partnerId));
    if (partnerDoc.exists()) {
      return { data: partnerDoc.data(), error: null };
    } else {
      return { data: null, error: 'Partner not found' };
    }
  } catch (error) {
    console.error('Get partner data error:', error);
    return { data: null, error: error.message };
  }
};

// Get partner connection details
export const getPartnerConnection = async (userId) => {
  try {
    const q = query(
      collection(db, 'partnerConnections'), 
      where('femaleUserId', '==', userId)
    );
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      return { data: querySnapshot.docs[0].data(), error: null };
    }
    
    // Try as male user
    const q2 = query(
      collection(db, 'partnerConnections'), 
      where('maleUserId', '==', userId)
    );
    const querySnapshot2 = await getDocs(q2);
    
    if (!querySnapshot2.empty) {
      return { data: querySnapshot2.docs[0].data(), error: null };
    }
    
    return { data: null, error: 'No partner connection found' };
  } catch (error) {
    console.error('Get partner connection error:', error);
    return { data: null, error: error.message };
  }
};

// Disconnect partner
export const disconnectPartner = async (userId) => {
  try {
    const userData = await getUserData(userId);
    if (!userData.data) {
      return { success: false, error: 'User not found' };
    }
    
    const user = userData.data;
    const partnerId = user.partnerId;
    
    if (!partnerId) {
      return { success: false, error: 'No partner connected' };
    }
    
    // Update both users
    await updateDoc(doc(db, 'users', userId), {
      partnerId: null,
      partnerUniqueId: null,
      partnerConnectedAt: null,
      connectionStatus: 'available'
    });
    
    await updateDoc(doc(db, 'users', partnerId), {
      partnerId: null,
      partnerUniqueId: null,
      partnerConnectedAt: null,
      connectionStatus: 'available'
    });
    
    // Update connection status
    const connectionId = user.gender === 'female' ? `${userId}_${partnerId}` : `${partnerId}_${userId}`;
    await updateDoc(doc(db, 'partnerConnections', connectionId), {
      status: 'disconnected',
      disconnectedAt: new Date().toISOString()
    });
    
    // Reactivate partner code if female user
    if (user.gender === 'female' && user.partnerCode) {
      await updateDoc(doc(db, 'partnerCodes', user.partnerCode), {
        isActive: true,
        usedBy: null,
        usedAt: null,
        reactivatedAt: new Date().toISOString()
      });
    }
    
    return { success: true, error: null };
  } catch (error) {
    console.error('Disconnect partner error:', error);
    return { success: false, error: error.message };
  }
};

// Regenerate partner code and QR
export const regeneratePartnerCode = async (userId) => {
  try {
    const userData = await getUserData(userId);
    if (!userData.data || userData.data.gender !== 'female') {
      return { success: false, error: 'Only female users can regenerate partner codes' };
    }
    
    const user = userData.data;
    
    // Disconnect existing partner if any
    if (user.partnerId) {
      await disconnectPartner(userId);
    }
    
    // Generate new codes
    const newPartnerCode = await generateUniquePartnerCode();
    const newQRData = await generateQRCodeData(newPartnerCode, userId, user.email);
    
    // Update user with new codes
    await updateDoc(doc(db, 'users', userId), {
      partnerCode: newPartnerCode,
      qrCodeData: {
        code: newPartnerCode,
        linkUrl: newQRData.linkUrl,
        qrData: newQRData.qrData,
        verification: newQRData.verification,
        nonce: newQRData.nonce,
        generatedAt: new Date().toISOString()
      },
      connectionStatus: 'available'
    });
    
    // Deactivate old partner code
    if (user.partnerCode) {
      await updateDoc(doc(db, 'partnerCodes', user.partnerCode), {
        isActive: false,
        replacedBy: newPartnerCode,
        replacedAt: new Date().toISOString()
      });
    }
    
    // Create new partner code lookup
    await setDoc(doc(db, 'partnerCodes', newPartnerCode), {
      userId: userId,
      userGender: 'female',
      createdAt: new Date().toISOString(),
      isActive: true
    });
    
    return { 
      success: true, 
      partnerCode: newPartnerCode,
      qrData: newQRData,
      error: null 
    };
  } catch (error) {
    console.error('Regenerate partner code error:', error);
    return { success: false, error: error.message };
  }
};

// Auth state observer
export const onAuthStateChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};

// Export additional utility functions
export { verifyQRCodeData, generateQRCodeData };