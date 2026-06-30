import { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChange, getUserData } from '../services/authService';
import { getUserCycleData, saveUserCycleData } from '../services/dataService';

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState({
    uid: null,
    gender: 'female',
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    isLoggedIn: false,
    isLoading: true,
    lastPeriodStart: null, // Will be loaded from Firebase or set by user
    cycleLength: 24,
    periodLength: 5
  });

  useEffect(() => {
    // Listen for authentication state changes
    const unsubscribe = onAuthStateChange(async (firebaseUser) => {
      try {
        if (firebaseUser) {
          // User is signed in
          console.log('Firebase user detected:', firebaseUser.uid);
          try {
            const { data: userData, error } = await getUserData(firebaseUser.uid);
            if (userData) {
              // Load cycle data from Firebase
              const { cycleData } = await getUserCycleData(firebaseUser.uid);
              
              setUser({
                uid: firebaseUser.uid,
                gender: userData.gender || 'female',
                name: userData.name || firebaseUser.displayName || '',
                email: userData.email || firebaseUser.email || '',
                phone: userData.phone || '',
                address: userData.address || '',
                city: userData.city || '',
                state: userData.state || '',
                pincode: userData.pincode || '',
                isLoggedIn: true,
                isLoading: false,
                lastPeriodStart: cycleData?.lastPeriodStart || userData.lastPeriodStart || null,
                cycleLength: cycleData?.cycleLength || userData.cycleLength || 24,
                periodLength: cycleData?.periodLength || userData.periodLength || 5,
                ...userData
              });
            } else {
              // Fallback if no user data in Firestore
              console.log('No Firestore data found, using Firebase auth data');
              setUser({
                uid: firebaseUser.uid,
                gender: 'female',
                name: firebaseUser.displayName || '',
                email: firebaseUser.email || '',
                phone: '',
                address: '',
                city: '',
                state: '',
                pincode: '',
                isLoggedIn: true,
                isLoading: false,
                lastPeriodStart: null,
                cycleLength: 24,
                periodLength: 5
              });
            }
          } catch (error) {
            console.error('Error fetching user data:', error);
            setUser({
              uid: firebaseUser.uid,
              gender: 'female',
              name: firebaseUser.displayName || '',
              email: firebaseUser.email || '',
              isLoggedIn: true,
              isLoading: false,
              lastPeriodStart: null,
              cycleLength: 24,
              periodLength: 5
            });
          }
        } else {
          // User is signed out
          console.log('No Firebase user detected');
          setUser({
            uid: null,
            gender: 'female',
            name: '',
            email: '',
            isLoggedIn: false,
            isLoading: false,
            lastPeriodStart: null,
            cycleLength: 28,
            periodLength: 5
          });
        }
      } catch (error) {
        console.error('Auth state change error:', error);
        // Fallback to not logged in state
        setUser({
          uid: null,
          gender: 'female',
          name: '',
          email: '',
          isLoggedIn: false,
          isLoading: false,
          lastPeriodStart: null,
          cycleLength: 24,
          periodLength: 5
        });
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const updateUser = (userData) => {
    setUser(prev => ({ ...prev, ...userData }));
  };

  const updateCycleData = async (cycleData) => {
    console.log('📊 Updating cycle data:', cycleData);
    
    // Update local state immediately
    setUser(prev => {
      const updated = { ...prev, ...cycleData };
      console.log('✅ User state updated:', updated);
      return updated;
    });
    
    // Save to Firebase if user is logged in
    if (user.uid && user.isLoggedIn) {
      const result = await saveUserCycleData(user.uid, cycleData);
      if (result.error) {
        console.error('❌ Error saving cycle data:', result.error);
      } else {
        console.log('✅ Cycle data saved to Firebase');
      }
    }
  };

  const logout = () => {
    setUser({
      uid: null,
      gender: 'female',
      name: '',
      email: '',
      isLoggedIn: false,
      isLoading: false,
      lastPeriodStart: null,
      cycleLength: 24,
      periodLength: 5
    });
  };

  return (
    <UserContext.Provider value={{ user, updateUser, updateCycleData, logout }}>
      {children}
    </UserContext.Provider>
  );
};