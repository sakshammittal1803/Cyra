import { useEffect, useState } from 'react';
import { dashboardAPI, ordersAPI } from '../services/api';
import { getSocket } from '../services/socket';
import { DashboardStats, Order } from '../types';
import toast from 'react-hot-toast';
import { TrendingUp, Clock, CheckCircle, DollarSign, ShoppingBag, Users, Activity, XCircle, AlertCircle, User, Phone, MessageSquare } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const fetchStats = async () => {
    try {
      console.log('📊 Fetching dashboard stats...');
      const response = await dashboardAPI.getStats();
      console.log('✅ Dashboard stats received:', response.data);
      setStats(response.data);
    } catch (error: any) {
      console.error('❌ Failed to fetch dashboard stats:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      toast.error(`Failed to fetch dashboard stats: ${error.response?.data?.error || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const openOrderDetails = (order: Order) => {
    setSelectedOrder(order);
    setShowOrderDetailsModal(true);
  };

  const closeOrderDetails = () => {
    setShowOrderDetailsModal(false);
    setSelectedOrder(null);
  };

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      await ordersAPI.updateStatus(orderId, newStatus);
      toast.success(`Order status updated to ${newStatus}!`);
      closeOrderDetails();
      fetchStats();
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  const handleCancel = async (orderId: number) => {
    if (!confirm('Are you sure you want to cancel this order?')) return;

    try {
      await ordersAPI.cancel(orderId);
      toast.success('Order cancelled');
      closeOrderDetails();
      fetchStats();
    } catch (error) {
      toast.error('Failed to cancel order');
    }
  };

  useEffect(() => {
    fetchStats();

    const socket = getSocket();
    if (socket) {
      socket.on('order:new', () => {
        fetchStats();
        const audio = new Audio('/notification.mp3');
        audio.play().catch(() => {});
        toast.success('🔔 New order received!', {
          duration: 4000,
          style: {
            background: '#10B981',
            color: 'white',
          },
        });
      });

      socket.on('order:updated', fetchStats);
    }

    return () => {
      if (socket) {
        socket.off('order:new');
        socket.off('order:updated');
      }
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="px-4 py-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's what's happening in your kitchen today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {/* Pending Orders */}
        <div className="bg-white overflow-hidden shadow-lg rounded-xl border border-gray-100">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
              <div className="ml-4 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Pending Orders</dt>
                  <dd className="text-2xl font-bold text-gray-900">{stats.orders.pending}</dd>
                </dl>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-sm text-gray-600">
                {stats.orders.pending > 0 ? 'Needs attention' : 'All caught up!'}
              </div>
            </div>
          </div>
        </div>

        {/* Preparing Orders */}
        <div className="bg-white overflow-hidden shadow-lg rounded-xl border border-gray-100">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Activity className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="ml-4 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Preparing</dt>
                  <dd className="text-2xl font-bold text-gray-900">{stats.orders.preparing}</dd>
                </dl>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-sm text-gray-600">
                In progress
              </div>
            </div>
          </div>
        </div>

        {/* Completed Orders */}
        <div className="bg-white overflow-hidden shadow-lg rounded-xl border border-gray-100">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="ml-4 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Completed</dt>
                  <dd className="text-2xl font-bold text-gray-900">{stats.orders.completed}</dd>
                </dl>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-sm text-green-600">
                Great job! 🎉
              </div>
            </div>
          </div>
        </div>

        {/* Today's Revenue */}
        <div className="bg-white overflow-hidden shadow-lg rounded-xl border border-gray-100">
          <div className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="ml-4 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Today's Revenue</dt>
                  <dd className="text-2xl font-bold text-gray-900">₹{stats.todaysRevenue.toFixed(2)}</dd>
                </dl>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-sm text-gray-600">
                From {stats.todaysOrders.completed} orders
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Revenue Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4 mb-8">
        {/* Total Revenue Card */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 overflow-hidden shadow-lg rounded-xl">
          <div className="p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6" />
              </div>
              <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded-full">All Time</span>
            </div>
            <div>
              <dt className="text-sm font-medium text-green-100">Total Revenue</dt>
              <dd className="text-3xl font-bold mt-1">₹{stats.revenue.toFixed(2)}</dd>
              <p className="text-xs text-green-100 mt-2">From {stats.orders.completed} completed orders</p>
            </div>
          </div>
        </div>

        {/* Pending Revenue Card */}
        <div className="bg-gradient-to-br from-yellow-500 to-orange-500 overflow-hidden shadow-lg rounded-xl">
          <div className="p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                <Clock className="h-6 w-6" />
              </div>
              <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded-full">Pending</span>
            </div>
            <div>
              <dt className="text-sm font-medium text-yellow-100">Pending Revenue</dt>
              <dd className="text-3xl font-bold mt-1">
                ₹{stats.recentOrders
                  .filter(o => o.status === 'pending' || o.status === 'preparing')
                  .reduce((sum, o) => sum + o.total_amount, 0)
                  .toFixed(2)}
              </dd>
              <p className="text-xs text-yellow-100 mt-2">
                From {stats.orders.pending + stats.orders.preparing} active orders
              </p>
            </div>
          </div>
        </div>

        {/* Today's Orders Summary */}
        <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <ShoppingBag className="w-5 h-5 mr-2 text-blue-600" />
            Today's Orders
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Total</span>
              <span className="text-lg font-bold text-gray-900">{stats.todaysOrders.total}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Pending</span>
              <span className="text-sm font-medium text-yellow-600">{stats.todaysOrders.pending}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Preparing</span>
              <span className="text-sm font-medium text-blue-600">{stats.todaysOrders.preparing}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Completed</span>
              <span className="text-sm font-medium text-green-600">{stats.todaysOrders.completed}</span>
            </div>
          </div>
        </div>

        {/* Average Order Value */}
        <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Users className="w-5 h-5 mr-2 text-purple-600" />
            Order Insights
          </h3>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-1">Average Order Value</p>
              <p className="text-2xl font-bold text-gray-900">
                ₹{stats.orders.completed > 0 ? (stats.revenue / stats.orders.completed).toFixed(2) : '0.00'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Today's Avg</p>
              <p className="text-xl font-semibold text-gray-900">
                ₹{stats.todaysOrders.completed > 0 ? (stats.todaysRevenue / stats.todaysOrders.completed).toFixed(2) : '0.00'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white shadow-lg rounded-xl border border-gray-100">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Users className="w-5 h-5 mr-2 text-blue-600" />
            Recent Orders
          </h2>
        </div>
        <div className="p-6">
          {stats.recentOrders.length > 0 ? (
            <div className="space-y-4">
              {stats.recentOrders.map((order) => (
                <div 
                  key={order.id} 
                  onClick={() => openOrderDetails(order)}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-blue-50 hover:border-blue-300 border border-transparent transition-all cursor-pointer"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <div className="font-medium text-gray-900">
                        Order #{order.cyra_order_id}
                      </div>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          order.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : order.status === 'cancelled'
                            ? 'bg-red-100 text-red-800'
                            : order.status === 'preparing'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                    <div className="mt-1 text-sm text-gray-600">
                      {order.customer_name} • {new Date(order.created_at).toLocaleString()}
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      Click to view details
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-semibold text-gray-900">
                      ₹{order.total_amount.toFixed(2)}
                    </div>
                    <div className="text-sm text-gray-500">
                      {order.items?.length || 0} items
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <ShoppingBag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No recent orders</p>
              <p className="text-sm text-gray-400 mt-1">Orders will appear here as they come in</p>
            </div>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      {showOrderDetailsModal && selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={closeOrderDetails}
          onStatusUpdate={handleStatusUpdate}
          onCancel={handleCancel}
        />
      )}
    </div>
  );
}

// Order Details Modal Component
interface OrderDetailsModalProps {
  order: Order;
  onClose: () => void;
  onStatusUpdate: (orderId: number, status: string) => void;
  onCancel: (orderId: number) => void;
}

function OrderDetailsModal({ order, onClose, onStatusUpdate, onCancel }: OrderDetailsModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Order #{order.cyra_order_id}</h2>
              <p className="text-blue-100 text-sm mt-1">
                {new Date(order.created_at).toLocaleString()}
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Customer Information */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
              <User className="w-5 h-5 mr-2 text-blue-600" />
              Customer Information
            </h3>
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-gray-600" />
                <span className="font-medium text-gray-900">{order.customer_name}</span>
              </div>
              {order.customer_phone && (
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-700">{order.customer_phone}</span>
                </div>
              )}
            </div>
          </div>

          {/* Delivery Address */}
          {order.delivery_address && order.delivery_address.fullAddress && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Delivery Address
              </h3>
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <p className="text-blue-900 font-medium">{order.delivery_address.fullAddress}</p>
              </div>
            </div>
          )}

          {/* Order Items */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
              <MessageSquare className="w-5 h-5 mr-2 text-blue-600" />
              Order Items ({order.items?.length || 0})
            </h3>
            <div className="space-y-2">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center py-3 px-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-blue-600 text-lg">{item.quantity}x</span>
                      <span className="font-medium text-gray-900">{item.item_name}</span>
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      ₹{item.price.toFixed(2)} each
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="font-bold text-gray-900 text-lg">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              )) || (
                <p className="text-gray-500 text-sm">No items listed</p>
              )}
            </div>
            
            {/* Total */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-900">Total Amount:</span>
                <span className="text-2xl font-bold text-blue-600">₹{order.total_amount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Customer Notes */}
          {order.customer_notes && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                <MessageSquare className="w-5 h-5 mr-2 text-blue-600" />
                Customer Notes
              </h3>
              <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                <p className="text-yellow-900">{order.customer_notes}</p>
              </div>
            </div>
          )}

          {/* Order Status */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Current Status</h3>
            <div className="flex items-center space-x-2">
              <span className={`inline-flex items-center px-4 py-2 rounded-lg text-base font-medium border-2 ${
                order.status === 'pending' ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                order.status === 'preparing' ? 'bg-purple-100 text-purple-800 border-purple-300' :
                order.status === 'completed' ? 'bg-green-100 text-green-800 border-green-300' :
                order.status === 'cancelled' ? 'bg-red-100 text-red-800 border-red-300' :
                'bg-gray-100 text-gray-800 border-gray-300'
              }`}>
                {order.status === 'pending' && <Clock className="w-5 h-5 mr-2" />}
                {order.status === 'preparing' && <AlertCircle className="w-5 h-5 mr-2" />}
                {order.status === 'completed' && <CheckCircle className="w-5 h-5 mr-2" />}
                {order.status === 'cancelled' && <XCircle className="w-5 h-5 mr-2" />}
                <span className="capitalize">{order.status}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Footer - Action Buttons */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          {order.status === 'pending' && (
            <div className="flex gap-3">
              <button
                onClick={() => onStatusUpdate(order.id, 'preparing')}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center space-x-2"
              >
                <AlertCircle className="w-5 h-5" />
                <span>Start Preparing</span>
              </button>
              <button
                onClick={() => onCancel(order.id)}
                className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center justify-center space-x-2"
              >
                <XCircle className="w-5 h-5" />
                <span>Cancel</span>
              </button>
            </div>
          )}
          
          {order.status === 'preparing' && (
            <div className="flex gap-3">
              <button
                onClick={() => onStatusUpdate(order.id, 'completed')}
                className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center justify-center space-x-2"
              >
                <CheckCircle className="w-5 h-5" />
                <span>Mark as Completed</span>
              </button>
              <button
                onClick={() => onCancel(order.id)}
                className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center justify-center space-x-2"
              >
                <XCircle className="w-5 h-5" />
                <span>Cancel</span>
              </button>
            </div>
          )}

          {(order.status === 'completed' || order.status === 'cancelled') && (
            <button
              onClick={onClose}
              className="w-full px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
