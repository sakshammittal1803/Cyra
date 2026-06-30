export interface User {
  id: number;
  email: string;
  role: 'admin' | 'staff';
  name: string;
  restaurantName?: string;
}

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  phase?: string;
  restaurantName?: string;
  image_url?: string;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  item_name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  cyra_order_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  delivery_address?: {
    address: string;
    city: string;
    state: string;
    pincode: string;
    fullAddress: string;
  };
  status: 'pending' | 'accepted' | 'preparing' | 'completed' | 'cancelled';
  total_amount: number;
  customer_notes?: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  orders: {
    pending: number;
    preparing: number;
    completed: number;
    cancelled: number;
  };
  revenue: number;
  todaysRevenue: number;
  todaysOrders: {
    total: number;
    pending: number;
    preparing: number;
    completed: number;
    cancelled: number;
  };
  recentOrders: Order[];
}
