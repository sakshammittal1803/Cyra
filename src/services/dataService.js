import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';

// Symptom logging functions
export const logSymptoms = async (userId, symptomsData) => {
  try {
    console.log('🔍 Checking for existing symptoms for date:', symptomsData.date);
    
    // Check if symptoms already exist for this date
    const q = query(
      collection(db, 'symptomLogs'),
      where('userId', '==', userId),
      where('date', '==', symptomsData.date)
    );
    
    const querySnapshot = await getDocs(q);
    
    const symptomData = {
      userId,
      date: symptomsData.date || new Date().toISOString().split('T')[0],
      feelings: symptomsData.feelings || [],
      mood: symptomsData.mood || [],
      physicalSymptoms: symptomsData.physicalSymptoms || [],
      emotions: symptomsData.emotions || [],
      menstrualFlow: symptomsData.menstrualFlow || [],
      activities: symptomsData.activities || [],
      waterIntake: symptomsData.waterIntake || [],
      weight: symptomsData.weight || null,
      discharge: symptomsData.discharge || [],
      digestion: symptomsData.digestion || [],
      sexDrive: symptomsData.sexDrive || [],
      medicine: symptomsData.medicine || [],
      other: symptomsData.other || [],
      pregnancyTest: symptomsData.pregnancyTest || [],
      ovulationTest: symptomsData.ovulationTest || [],
      temperature: symptomsData.temperature || null,
      notes: symptomsData.notes || '',
      updatedAt: serverTimestamp()
    };
    
    if (!querySnapshot.empty) {
      // Update existing entry
      const existingDoc = querySnapshot.docs[0];
      console.log('📝 Updating existing symptom log:', existingDoc.id);
      await updateDoc(doc(db, 'symptomLogs', existingDoc.id), symptomData);
      return { id: existingDoc.id, error: null };
    } else {
      // Create new entry
      console.log('➕ Creating new symptom log');
      symptomData.createdAt = serverTimestamp();
      const docRef = await addDoc(collection(db, 'symptomLogs'), symptomData);
      console.log('✅ Created with ID:', docRef.id);
      return { id: docRef.id, error: null };
    }
  } catch (error) {
    console.error('❌ Log symptoms error:', error);
    return { id: null, error: error.message };
  }
};

// Get user's symptom logs
export const getUserSymptomLogs = async (userId, limitCount = 50) => {
  try {
    const q = query(
      collection(db, 'symptomLogs'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    const logs = [];
    querySnapshot.forEach((doc) => {
      logs.push({ id: doc.id, ...doc.data() });
    });
    return { logs, error: null };
  } catch (error) {
    console.error('Get symptom logs error:', error);
    return { logs: [], error: error.message };
  }
};

// Get symptoms for a specific date
export const getSymptomsByDate = async (userId, date) => {
  try {
    const q = query(
      collection(db, 'symptomLogs'),
      where('userId', '==', userId),
      where('date', '==', date)
    );
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { symptoms: { id: doc.id, ...doc.data() }, error: null };
    }
    
    return { symptoms: null, error: null };
  } catch (error) {
    console.error('Get symptoms by date error:', error);
    return { symptoms: null, error: error.message };
  }
};

// Get partner's symptom logs (for male users to view female partner's data)
export const getPartnerSymptomLogs = async (partnerUserId, limitCount = 50) => {
  try {
    const q = query(
      collection(db, 'symptomLogs'),
      where('userId', '==', partnerUserId),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    const logs = [];
    querySnapshot.forEach((doc) => {
      logs.push({ id: doc.id, ...doc.data() });
    });
    return { logs, error: null };
  } catch (error) {
    console.error('Get partner symptom logs error:', error);
    return { logs: [], error: error.message };
  }
};

// Update symptom log
export const updateSymptomLog = async (logId, updatedData) => {
  try {
    const logRef = doc(db, 'symptomLogs', logId);
    await updateDoc(logRef, {
      ...updatedData,
      updatedAt: serverTimestamp()
    });
    return { error: null };
  } catch (error) {
    console.error('Update symptom log error:', error);
    return { error: error.message };
  }
};

// Delete symptom log
export const deleteSymptomLog = async (logId) => {
  try {
    await deleteDoc(doc(db, 'symptomLogs', logId));
    return { error: null };
  } catch (error) {
    console.error('Delete symptom log error:', error);
    return { error: error.message };
  }
};

// Chat functions
export const saveChatMessage = async (userId, message, isAI = false, messageType = 'text') => {
  try {
    console.log('💾 saveChatMessage called:', {
      userId,
      messageLength: message.length,
      isAI,
      messageType
    });
    
    const docRef = await addDoc(collection(db, 'chatMessages'), {
      userId,
      message,
      isAI,
      messageType, // 'text', 'voice', 'file'
      timestamp: serverTimestamp(),
      createdAt: new Date().toISOString()
    });
    
    console.log('✅ Message saved with ID:', docRef.id);
    return { id: docRef.id, error: null };
  } catch (error) {
    console.error('❌ Save chat message error:', error);
    return { id: null, error: error.message };
  }
};

// Get user's chat history
export const getUserChatHistory = async (userId, limitCount = 100) => {
  try {
    console.log('📡 getUserChatHistory called for userId:', userId);
    
    const q = query(
      collection(db, 'chatMessages'),
      where('userId', '==', userId),
      orderBy('timestamp', 'asc'),
      limit(limitCount)
    );
    
    console.log('🔍 Executing Firestore query...');
    const querySnapshot = await getDocs(q);
    
    console.log('📊 Query returned', querySnapshot.size, 'documents');
    
    const messages = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      console.log('📄 Document:', doc.id, data);
      messages.push({ id: doc.id, ...data });
    });
    
    console.log('✅ Returning', messages.length, 'messages');
    return { messages, error: null };
  } catch (error) {
    console.error('❌ Get chat history error:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    
    // If orderBy fails (missing index), try without ordering
    if (error.code === 'failed-precondition') {
      console.log('⚠️ Trying query without orderBy due to missing index...');
      try {
        const q = query(
          collection(db, 'chatMessages'),
          where('userId', '==', userId),
          limit(limitCount)
        );
        const querySnapshot = await getDocs(q);
        const messages = [];
        querySnapshot.forEach((doc) => {
          messages.push({ id: doc.id, ...doc.data() });
        });
        
        // Sort manually by createdAt
        messages.sort((a, b) => {
          const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0);
          const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0);
          return dateA - dateB;
        });
        
        console.log('✅ Fallback query returned', messages.length, 'messages');
        return { messages, error: null };
      } catch (fallbackError) {
        console.error('❌ Fallback query also failed:', fallbackError);
        return { messages: [], error: fallbackError.message };
      }
    }
    
    return { messages: [], error: error.message };
  }
};

// Save remedy usage
export const saveRemedyUsage = async (userId, remedyData) => {
  try {
    const docRef = await addDoc(collection(db, 'remedyUsage'), {
      userId,
      remedyName: remedyData.name,
      remedyType: remedyData.type, // 'exercise', 'nutrition', 'lifestyle', etc.
      remedyCategory: remedyData.category,
      description: remedyData.description,
      effectiveness: remedyData.effectiveness || null, // User rating 1-5
      notes: remedyData.notes || '',
      dateUsed: remedyData.dateUsed || new Date().toISOString().split('T')[0],
      createdAt: serverTimestamp()
    });
    return { id: docRef.id, error: null };
  } catch (error) {
    console.error('Save remedy usage error:', error);
    return { id: null, error: error.message };
  }
};

// Get user's remedy history
export const getUserRemedyHistory = async (userId, limitCount = 50) => {
  try {
    const q = query(
      collection(db, 'remedyUsage'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    const remedies = [];
    querySnapshot.forEach((doc) => {
      remedies.push({ id: doc.id, ...doc.data() });
    });
    return { remedies, error: null };
  } catch (error) {
    console.error('Get remedy history error:', error);
    return { remedies: [], error: error.message };
  }
};

// Save user preferences
export const saveUserPreferences = async (userId, preferences) => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      preferences: {
        notifications: preferences.notifications || true,
        reminderTime: preferences.reminderTime || '09:00',
        cycleLength: preferences.cycleLength || 28,
        periodLength: preferences.periodLength || 5,
        language: preferences.language || 'en',
        theme: preferences.theme || 'light',
        ...preferences
      },
      updatedAt: serverTimestamp()
    });
    return { error: null };
  } catch (error) {
    console.error('Save user preferences error:', error);
    return { error: error.message };
  }
};

// Get user preferences
export const getUserPreferences = async (userId) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      const userData = userDoc.data();
      return { preferences: userData.preferences || {}, error: null };
    } else {
      return { preferences: {}, error: 'User not found' };
    }
  } catch (error) {
    console.error('Get user preferences error:', error);
    return { preferences: {}, error: error.message };
  }
};

// Partner connection functions
export const getPartnerConnection = async (userId) => {
  try {
    // Check if user is female (has partnerId) or male (is linked to female)
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (!userDoc.exists()) {
      return { connection: null, error: 'User not found' };
    }
    
    const userData = userDoc.data();
    let connectionQuery;
    
    if (userData.gender === 'female') {
      connectionQuery = query(
        collection(db, 'partnerConnections'),
        where('femaleUserId', '==', userId)
      );
    } else {
      connectionQuery = query(
        collection(db, 'partnerConnections'),
        where('maleUserId', '==', userId)
      );
    }
    
    const querySnapshot = await getDocs(connectionQuery);
    if (!querySnapshot.empty) {
      const connectionDoc = querySnapshot.docs[0];
      return { connection: { id: connectionDoc.id, ...connectionDoc.data() }, error: null };
    } else {
      return { connection: null, error: 'No partner connection found' };
    }
  } catch (error) {
    console.error('Get partner connection error:', error);
    return { connection: null, error: error.message };
  }
};

// Analytics and insights
export const saveUserAnalytics = async (userId, analyticsData) => {
  try {
    const docRef = await addDoc(collection(db, 'userAnalytics'), {
      userId,
      eventType: analyticsData.eventType, // 'page_view', 'feature_use', 'symptom_log', etc.
      eventData: analyticsData.eventData || {},
      timestamp: serverTimestamp(),
      createdAt: new Date().toISOString()
    });
    return { id: docRef.id, error: null };
  } catch (error) {
    console.error('Save analytics error:', error);
    return { id: null, error: error.message };
  }
};

// Save user cycle data
export const saveUserCycleData = async (userId, cycleData) => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      lastPeriodStart: cycleData.lastPeriodStart,
      cycleLength: cycleData.cycleLength || 28,
      periodLength: cycleData.periodLength || 5,
      updatedAt: serverTimestamp()
    });
    return { error: null };
  } catch (error) {
    console.error('Save cycle data error:', error);
    return { error: error.message };
  }
};

// Get user cycle data
export const getUserCycleData = async (userId) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      const userData = userDoc.data();
      return { 
        cycleData: {
          lastPeriodStart: userData.lastPeriodStart || null,
          cycleLength: userData.cycleLength || 28,
          periodLength: userData.periodLength || 5
        }, 
        error: null 
      };
    } else {
      return { cycleData: null, error: 'User not found' };
    }
  } catch (error) {
    console.error('Get cycle data error:', error);
    return { cycleData: null, error: error.message };
  }
};