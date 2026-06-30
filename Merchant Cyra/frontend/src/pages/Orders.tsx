import { useEffect, useState } from 'react';
import { ordersAPI } from '../services/api';
import { getSocket } from '../services/socket';
import { Order } from '../types';
import toast from 'react-hot-toast';
import { Filter, Search, Clock, CheckCircle, XCircle, AlertCircle, Phone, User, MessageSquare, BookOpen, ChefHat } from 'lucide-react';

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [selectedOrderItem, setSelectedOrderItem] = useState<any>(null);
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const fetchOrders = async () => {
    try {
      const response = await ordersAPI.getAll(filter || undefined);
      setOrders(response.data);
    } catch (error) {
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  // Sample recipes data - in production this would come from an API
  const sampleRecipes = [
    {
      id: 1,
      itemName: 'Chicken Biryani',
      ingredients: [
        '2 cups Basmati rice',
        '500g Chicken (cut into pieces)',
        '2 large Onions (sliced)',
        '1 cup Yogurt',
        '2 tbsp Ginger-garlic paste',
        '1 tsp Red chili powder',
        '1/2 tsp Turmeric powder',
        '1 tsp Garam masala',
        '4-5 Green cardamom',
        '2 Bay leaves',
        'Salt to taste',
        'Oil/Ghee for cooking'
      ],
      instructions: [
        'Soak basmati rice for 30 minutes',
        'Marinate chicken with yogurt, ginger-garlic paste, and spices for 1 hour',
        'Deep fry sliced onions until golden brown',
        'Cook marinated chicken until 70% done',
        'Boil rice with whole spices until 70% cooked',
        'Layer rice and chicken alternately',
        'Sprinkle fried onions and mint leaves',
        'Cover and cook on dum for 45 minutes',
        'Serve hot with raita and shorba'
      ],
      cookingTime: '90 minutes',
      servings: '4-6 people',
      difficulty: 'Medium'
    },
    {
      id: 2,
      itemName: 'Butter Chicken',
      ingredients: [
        '500g Chicken (boneless)',
        '1 cup Heavy cream',
        '2 tbsp Butter',
        '1 large Onion (chopped)',
        '3 Tomatoes (chopped)',
        '2 tbsp Ginger-garlic paste',
        '1 tsp Red chili powder',
        '1 tsp Garam masala',
        '1/2 tsp Turmeric',
        '1 tbsp Tomato paste',
        'Salt to taste',
        'Fresh coriander for garnish'
      ],
      instructions: [
        'Cut chicken into bite-sized pieces',
        'Marinate chicken with yogurt and spices for 30 minutes',
        'Cook chicken in a pan until golden brown',
        'In another pan, sauté onions until golden',
        'Add tomatoes and cook until soft',
        'Blend the mixture into a smooth paste',
        'Add butter, cream, and cooked chicken',
        'Simmer for 10-15 minutes',
        'Garnish with coriander and serve with naan'
      ],
      cookingTime: '45 minutes',
      servings: '3-4 people',
      difficulty: 'Easy'
    }
  ];

  const openRecipeModal = (orderItem: any) => {
    const recipe = sampleRecipes.find(r => r.itemName.toLowerCase().includes(orderItem.item_name.toLowerCase()));
    if (recipe) {
      setSelectedOrderItem({ ...orderItem, recipe });
      setShowRecipeModal(true);
    } else {
      toast.error('Recipe not found for this item');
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

  useEffect(() => {
    fetchOrders();

    const socket = getSocket();
    if (socket) {
      socket.on('order:new', (order: Order) => {
        setOrders((prev) => [order, ...prev]);
        toast.success(`🔔 New order from ${order.customer_name}!`, {
          duration: 4000,
          style: {
            background: '#10B981',
            color: 'white',
          },
        });
      });

      socket.on('order:updated', (order: Order) => {
        setOrders((prev) =>
          prev.map((o) => (o.id === order.id ? order : o))
        );
      });
    }

    return () => {
      if (socket) {
        socket.off('order:new');
        socket.off('order:updated');
      }
    };
  }, [filter]);

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      await ordersAPI.updateStatus(orderId, newStatus);
      toast.success(`Order status updated to ${newStatus}!`);
      // Close modal and refresh orders list
      closeOrderDetails();
      fetchOrders();
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  const handleCancel = async (orderId: number) => {
    if (!confirm('Are you sure you want to cancel this order?')) return;

    try {
      await ordersAPI.cancel(orderId);
      toast.success('Order cancelled');
      // Close modal and refresh orders list
      closeOrderDetails();
      fetchOrders();
    } catch (error) {
      toast.error('Failed to cancel order');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'accepted':
      case 'preparing':
        return <AlertCircle className="w-4 h-4" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'accepted':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'preparing':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const filteredOrders = orders.filter(order =>
    order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.cyra_order_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
          <button
            onClick={() => {
              setSelectedOrderItem(null);
              setShowRecipeModal(true);
            }}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <BookOpen className="w-4 h-4 mr-2" />
            View All Recipes
          </button>
        </div>
        <p className="text-gray-600">Manage incoming orders and track their progress</p>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by customer name or order ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="sm:w-48">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Filter className="h-5 w-5 text-gray-400" />
              </div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Orders</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="preparing">Preparing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Orders List - Clickable Cards */}
      <div className="space-y-4">
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <div 
              key={order.id} 
              onClick={() => openOrderDetails(order)}
              className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg hover:border-blue-300 transition-all cursor-pointer"
            >
              <div className="px-6 py-4">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center space-x-4 flex-1">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Order #{order.cyra_order_id}
                      </h3>
                      <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                        <div className="flex items-center">
                          <User className="w-4 h-4 mr-1" />
                          {order.customer_name}
                        </div>
                        {order.customer_phone && (
                          <div className="flex items-center">
                            <Phone className="w-4 h-4 mr-1" />
                            {order.customer_phone}
                          </div>
                        )}
                        <div>
                          {new Date(order.created_at).toLocaleString()}
                        </div>
                      </div>
                      <div className="mt-2 text-sm text-gray-600">
                        {order.items?.length || 0} items • Click to view details
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(order.status)}`}
                    >
                      {getStatusIcon(order.status)}
                      <span className="ml-1 capitalize">{order.status}</span>
                    </span>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">
                        ₹{order.total_amount.toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm || filter ? 'No matching orders found' : 'No orders yet'}
            </h3>
            <p className="text-gray-500">
              {searchTerm || filter 
                ? 'Try adjusting your search or filter criteria'
                : 'Orders will appear here as they come in from your customers'
              }
            </p>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {showOrderDetailsModal && selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={closeOrderDetails}
          onStatusUpdate={handleStatusUpdate}
          onCancel={handleCancel}
          onViewRecipe={openRecipeModal}
        />
      )}

      {/* Recipe Modal */}
      {showRecipeModal && selectedOrderItem && (
        <RecipeModal
          orderItem={selectedOrderItem}
          onClose={() => setShowRecipeModal(false)}
        />
      )}

      {/* All Recipes Modal */}
      {showRecipeModal && !selectedOrderItem && (
        <AllRecipesModal
          recipes={sampleRecipes}
          onClose={() => setShowRecipeModal(false)}
          onSelectRecipe={(recipe) => {
            setSelectedOrderItem({ item_name: recipe.itemName, quantity: 1, recipe });
            // Keep modal open to show selected recipe
          }}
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
  onViewRecipe: (item: any) => void;
}

function OrderDetailsModal({ order, onClose, onStatusUpdate, onCancel, onViewRecipe }: OrderDetailsModalProps) {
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
                <div key={idx} className="flex justify-between items-center py-3 px-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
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
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewRecipe(item);
                      }}
                      className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                      title="View Recipe"
                    >
                      <BookOpen className="w-5 h-5" />
                    </button>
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

// Recipe Modal Component
interface RecipeModalProps {
  orderItem: any;
  onClose: () => void;
}

function RecipeModal({ orderItem, onClose }: RecipeModalProps) {
  const recipe = orderItem.recipe;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <ChefHat className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{recipe.itemName} Recipe</h2>
                <p className="text-blue-100 text-sm">
                  Quantity needed: {orderItem.quantity}x | {recipe.cookingTime} | {recipe.difficulty}
                </p>
              </div>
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
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Ingredients */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mr-2">
                  <span className="text-green-600 text-sm font-bold">1</span>
                </div>
                Ingredients
              </h3>
              <div className="space-y-2">
                {recipe.ingredients.map((ingredient: string, idx: number) => (
                  <div key={idx} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-gray-700">{ingredient}</span>
                  </div>
                ))}
              </div>

              {/* Recipe Info */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Recipe Information</h4>
                <div className="space-y-1 text-sm text-blue-700">
                  <div><strong>Cooking Time:</strong> {recipe.cookingTime}</div>
                  <div><strong>Servings:</strong> {recipe.servings}</div>
                  <div><strong>Difficulty:</strong> {recipe.difficulty}</div>
                  <div><strong>Order Quantity:</strong> {orderItem.quantity}x portions</div>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-2">
                  <span className="text-blue-600 text-sm font-bold">2</span>
                </div>
                Cooking Instructions
              </h3>
              <div className="space-y-3">
                {recipe.instructions.map((instruction: string, idx: number) => (
                  <div key={idx} className="flex space-x-3">
                    <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                      {idx + 1}
                    </div>
                    <p className="text-gray-700 leading-relaxed">{instruction}</p>
                  </div>
                ))}
              </div>

              {/* Scaling Note */}
              {orderItem.quantity > 1 && (
                <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-800">Scaling Note</h4>
                      <p className="text-sm text-yellow-700 mt-1">
                        This recipe serves {recipe.servings}. For {orderItem.quantity} portions, 
                        multiply all ingredients by {orderItem.quantity} and adjust cooking time accordingly.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              💡 Tip: Check all ingredients before starting preparation
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Got it!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// All Recipes Modal Component
interface AllRecipesModalProps {
  recipes: any[];
  onClose: () => void;
  onSelectRecipe: (recipe: any) => void;
}

function AllRecipesModal({ recipes, onClose, onSelectRecipe }: AllRecipesModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-green-600 to-blue-600 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Recipe Collection</h2>
                <p className="text-green-100 text-sm">All available recipes for your menu items</p>
              </div>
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
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {recipes.map((recipe) => (
              <div key={recipe.id} className="bg-gray-50 rounded-xl p-6 hover:bg-gray-100 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{recipe.itemName}</h3>
                  <button
                    onClick={() => onSelectRecipe(recipe)}
                    className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    View Recipe
                  </button>
                </div>
                
                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span>{recipe.cookingTime}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4" />
                    <span>{recipe.servings}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>Difficulty: {recipe.difficulty}</span>
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="font-medium text-gray-700 mb-2">Key Ingredients:</h4>
                  <div className="flex flex-wrap gap-1">
                    {recipe.ingredients.slice(0, 4).map((ingredient: string, idx: number) => (
                      <span key={idx} className="px-2 py-1 bg-white rounded text-xs text-gray-600">
                        {ingredient.split(' ').slice(-2).join(' ')}
                      </span>
                    ))}
                    {recipe.ingredients.length > 4 && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded text-xs">
                        +{recipe.ingredients.length - 4} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              📚 {recipes.length} recipes available
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
