import { getDatabase, ref, push, set, get } from 'firebase/database';

/**
 * Service to place orders to Firebase
 * Orders are synced to merchant backend
 */

// Place an order to Firebase
export const placeOrder = async (orderData) => {
  try {
    const database = getDatabase();
    const ordersRef = ref(database, 'orders');
    
    // Create new order reference
    const newOrderRef = push(ordersRef);
    
    // Prepare order data
    const order = {
      orderId: newOrderRef.key,
      customerName: orderData.customerName,
      customerPhone: orderData.customerPhone || '',
      customerEmail: orderData.customerEmail || '',
      deliveryAddress: {
        address: orderData.address || '',
        city: orderData.city || '',
        state: orderData.state || '',
        pincode: orderData.pincode || '',
        fullAddress: orderData.fullAddress || ''
      },
      items: orderData.items.map(item => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        restaurantName: item.restaurantName || 'Restaurant',
      })),
      totalAmount: orderData.totalAmount,
      notes: orderData.notes || '',
      status: 'pending',
      timestamp: Date.now(),
      createdAt: new Date().toISOString(),
    };
    
    // Save to Firebase
    await set(newOrderRef, order);
    
    console.log('✅ Order placed successfully:', order.orderId);
    return { success: true, orderId: order.orderId };
  } catch (error) {
    console.error('❌ Error placing order:', error);
    throw error;
  }
};

// Get order status
export const getOrderStatus = async (orderId) => {
  try {
    const database = getDatabase();
    const orderRef = ref(database, `orders/${orderId}`);
    
    const snapshot = await get(orderRef);
    if (snapshot.exists()) {
      return snapshot.val();
    }
    return null;
  } catch (error) {
    console.error('Error getting order status:', error);
    return null;
  }
};
