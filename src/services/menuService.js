import { db } from '../config/firebase';
import { ref, onValue, off } from 'firebase/database';
import { getDatabase, ref as dbRef, onValue as dbOnValue } from 'firebase/database';

/**
 * Service to fetch merchant menu items from Firebase
 * Merchant backend syncs menu to Firebase at /merchantMenu
 */

// Get real-time menu items from Firebase
export const subscribeToMerchantMenu = (callback) => {
  try {
    const database = getDatabase();
    const menuRef = dbRef(database, 'merchantMenu');
    
    const unsubscribe = dbOnValue(menuRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Convert Firebase object to array
        const menuItems = Object.entries(data).map(([id, item]) => ({
          id,
          ...item,
        }));
        callback(menuItems);
      } else {
        callback([]);
      }
    }, (error) => {
      console.error('Error fetching merchant menu:', error);
      callback([]);
    });

    return unsubscribe;
  } catch (error) {
    console.error('Error subscribing to merchant menu:', error);
    return () => {};
  }
};

// Get menu items once (no real-time updates)
export const getMerchantMenu = async () => {
  try {
    const database = getDatabase();
    const menuRef = dbRef(database, 'merchantMenu');
    
    return new Promise((resolve, reject) => {
      dbOnValue(menuRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const menuItems = Object.entries(data).map(([id, item]) => ({
            id,
            ...item,
          }));
          resolve(menuItems);
        } else {
          resolve([]);
        }
      }, { onlyOnce: true });
    });
  } catch (error) {
    console.error('Error getting merchant menu:', error);
    return [];
  }
};

// Transform merchant menu item to match Cyra app format
export const transformMerchantItem = (merchantItem) => {
  console.log('🔍 Raw merchant item from Firebase:', merchantItem);
  
  // Use merchant-selected phase, or fall back to auto-detection
  const phase = merchantItem.phase && merchantItem.phase !== 'all' 
    ? merchantItem.phase 
    : assignPhaseToItem(merchantItem);
  
  const transformed = {
    id: merchantItem.id,
    name: merchantItem.name,
    benefit: merchantItem.description || 'Delicious and nutritious',
    phase: phase,
    emoji: getCategoryEmoji(merchantItem.category),
    type: merchantItem.category || 'Dish',
    time: '15m',
    price: merchantItem.price || 99,
    rating: 4.5,
    imageUrl: merchantItem.imageUrl,
    isAvailable: merchantItem.isAvailable !== false,
    merchantPhase: merchantItem.phase,
    restaurantName: merchantItem.restaurantName || 'Restaurant',
    source: 'merchant', // Explicitly mark as merchant
  };
  
  console.log('✅ Transformed item:', transformed);
  return transformed;
};

// Get emoji based on category
const getCategoryEmoji = (category) => {
  const emojiMap = {
    'drinks': '🍵',
    'beverages': '🥤',
    'breakfast': '🍳',
    'lunch': '🍱',
    'dinner': '🍽️',
    'snacks': '🍪',
    'desserts': '🍰',
    'salads': '🥗',
    'soups': '🍲',
    'main-course': '🍛',
    'appetizers': '🥟',
  };
  
  return emojiMap[category?.toLowerCase()] || '🍽️';
};

// Assign phase based on category or ingredients
export const assignPhaseToItem = (merchantItem) => {
  const name = merchantItem.name?.toLowerCase() || '';
  const description = merchantItem.description?.toLowerCase() || '';
  const category = merchantItem.category?.toLowerCase() || '';
  
  // Menstrual phase - iron-rich, warming foods
  if (name.includes('ginger') || name.includes('turmeric') || 
      description.includes('iron') || description.includes('warming')) {
    return 'menstrual';
  }
  
  // Follicular phase - light, fresh foods
  if (name.includes('salad') || name.includes('smoothie') || 
      category.includes('salad') || description.includes('fresh')) {
    return 'follicular';
  }
  
  // Ovulation phase - protein-rich
  if (name.includes('protein') || name.includes('chicken') || 
      name.includes('fish') || description.includes('protein')) {
    return 'ovulation';
  }
  
  // Luteal phase - complex carbs, magnesium
  if (name.includes('chocolate') || name.includes('quinoa') || 
      description.includes('magnesium') || description.includes('complex carb')) {
    return 'luteal';
  }
  
  // Default to menstrual
  return 'menstrual';
};
