import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { remedies } from '../data/mockData';
import { getCurrentCycleDay, getCurrentPhase, PHASES } from '../utils/cycleCalculations';
import { Search, Clock, Zap, LogOut, Plus, ChevronDown, ShoppingCart, Star, MapPin, Truck, Heart } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { subscribeToMerchantMenu, transformMerchantItem, assignPhaseToItem } from '../services/menuService';
import { placeOrder } from '../services/orderService';
import toast from 'react-hot-toast';

const Menu = () => {
  const navigate = useNavigate();
  const { user, logout } = useUser();
  // Get current cycle day and phase first using user's cycle parameters
  const currentCycleDay = getCurrentCycleDay(user.lastPeriodStart, user.cycleLength);
  const currentPhase = getCurrentPhase(user.lastPeriodStart, user.cycleLength, user.periodLength);
  
  const [activeTab, setActiveTab] = useState(currentPhase.id); // Default to current phase
  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState(new Set());
  const [showCart, setShowCart] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState({
    address: user.address || '',
    city: user.city || '',
    state: user.state || '',
    pincode: user.pincode || '',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [merchantMenuItems, setMerchantMenuItems] = useState([]);
  const [isLoadingMenu, setIsLoadingMenu] = useState(true);
  
  // Tabs: All 4 phases + 'All'
  const tabs = [
    { id: 'menstrual', label: 'Menstrual' },
    { id: 'follicular', label: 'Follicular' },
    { id: 'ovulation', label: 'Ovulation' },
    { id: 'luteal', label: 'Luteal' },
    { id: 'all', label: 'All Phases' }
  ];

  // Subscribe to merchant menu from Firebase
  useEffect(() => {
    const unsubscribe = subscribeToMerchantMenu((items) => {
      console.log('Received merchant menu items:', items);
      // Transform merchant items to Cyra format
      const transformedItems = items
        .filter(item => item.isAvailable !== false)
        .map(item => {
          const transformed = transformMerchantItem(item);
          console.log('Transformed item:', transformed); // Debug log
          return transformed;
        });
      setMerchantMenuItems(transformedItems);
      setIsLoadingMenu(false);
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Combine mock items with merchant items
  const mockItems = [
    ...remedies.drinks.map(d => ({...d, type: 'Drink', emoji: '🍵', time: '5m', price: 49, rating: 4.5, source: 'mock'})), 
    ...remedies.recipes.map(r => ({...r, type: 'Recipe', emoji: '🥣', time: '10m', price: 99, rating: 4.7, source: 'mock'}))
  ];
  
  // Merchant items already have source: 'merchant' from transformMerchantItem
  // Don't override it
  const allItems = [...merchantMenuItems, ...mockItems];
  
  console.log('📊 All items combined:', allItems);
  console.log('📊 Merchant items count:', merchantMenuItems.length);
  console.log('📊 Items with restaurantName:', allItems.filter(i => i.restaurantName).length);

  // Search functionality
  const searchResults = searchQuery.trim() 
    ? allItems.filter(item => 
        (item.name && item.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.benefit && item.benefit.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.phase && item.phase.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  // Filter items based on active tab
  const filteredItems = activeTab === 'all' 
    ? allItems 
    : allItems.filter(item => item.phase === activeTab);

  // Handle search input
  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    setIsSearching(query.trim().length > 0);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setIsSearching(false);
  };

  // Today's Pick - rotates daily based on cycle day
  // currentCycleDay and currentPhase already defined above
  
  // Get all items for current phase
  const currentPhaseItems = allItems.filter(item => item.phase === currentPhase.id);
  
  // Use cycle day to rotate through items (changes daily)
  // This ensures a different pick each day, even within the same phase
  const todaysPick = currentPhaseItems.length > 0 
    ? currentPhaseItems[currentCycleDay % currentPhaseItems.length]
    : allItems[0];

  const handleLogout = () => {
    // Clear any stored authentication data here
    logout();
    navigate('/');
  };

  const addToCart = (item) => {
    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
      setCart(cart.map(cartItem => 
        cartItem.id === item.id 
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  const removeFromCart = (itemId) => {
    setCart(cart.filter(item => item.id !== itemId));
  };

  const updateQuantity = (itemId, change) => {
    setCart(cart.map(item => {
      if (item.id === itemId) {
        const newQuantity = item.quantity + change;
        return { ...item, quantity: newQuantity };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const toggleFavorite = (itemId) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(itemId)) {
      newFavorites.delete(itemId);
    } else {
      newFavorites.add(itemId);
    }
    setFavorites(newFavorites);
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      toast.error('Your cart is empty!');
      return;
    }

    // Check if address is provided
    if (!deliveryAddress.address || !deliveryAddress.city || !deliveryAddress.pincode) {
      setShowAddressModal(true);
      return;
    }

    try {
      const deliveryFee = cartTotal >= 199 ? 0 : 40;
      const taxes = Math.round(cartTotal * 0.05);
      const total = cartTotal + deliveryFee + taxes;

      const fullAddress = `${deliveryAddress.address}, ${deliveryAddress.city}, ${deliveryAddress.state}, ${deliveryAddress.pincode}`;

      const orderData = {
        customerName: user.name || 'Cyra User',
        customerPhone: user.phone || '',
        customerEmail: user.email || '',
        address: deliveryAddress.address,
        city: deliveryAddress.city,
        state: deliveryAddress.state,
        pincode: deliveryAddress.pincode,
        fullAddress: fullAddress,
        items: cart,
        totalAmount: total,
        notes: `Cycle Phase: ${currentPhase.name}`,
      };

      toast.loading('Placing your order...');
      const result = await placeOrder(orderData);
      
      if (result.success) {
        toast.dismiss();
        toast.success('Order placed successfully! 🎉');
        setCart([]); // Clear cart
        setShowCart(false);
      }
    } catch (error) {
      toast.dismiss();
      toast.error('Failed to place order. Please try again.');
      console.error('Order error:', error);
    }
  };

  const handleAddressSubmit = () => {
    if (!deliveryAddress.address || !deliveryAddress.city || !deliveryAddress.pincode) {
      toast.error('Please fill in all required address fields');
      return;
    }
    setShowAddressModal(false);
    handlePlaceOrder();
  };

  return (
    <div className="min-h-screen px-4 sm:px-6 py-4 sm:py-6 pb-32 md:pb-40 max-w-7xl mx-auto bg-cyra-bg dark:bg-slate-900">
      {/* Header with Logout */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-serif font-bold text-cyra-text dark:text-slate-100">Cyra Kitchen</h1>
          <div className="flex items-center space-x-2 text-xs text-cyra-muted dark:text-slate-400 mt-1">
            <MapPin size={12} />
            <span>Delivering cycle-friendly meals</span>
            <span className="text-green-600 dark:text-green-400">• Open Now</span>
          </div>
        </div>
        <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto">
          {/* Cart Button */}
          <button
            onClick={() => setShowCart(!showCart)}
            className={`relative flex items-center space-x-2 px-3 sm:px-4 py-2 ${currentPhase.bgClass} text-white rounded-xl hover:opacity-90 transition-all text-sm whitespace-nowrap`}
          >
            <ShoppingCart size={16} />
            <span className="font-medium">Cart</span>
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </button>
          
          {/* Dashboard Link */}
          <button
            onClick={() => navigate('/home')}
            className={`flex items-center space-x-2 px-3 sm:px-4 py-2 ${currentPhase.bgClass} text-white rounded-xl hover:opacity-90 transition-all text-sm whitespace-nowrap`}
          >
            <span className="font-medium">Home</span>
          </button>
          
          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 px-3 sm:px-4 py-2 text-cyra-muted dark:text-slate-400 hover:text-cyra-text dark:hover:text-slate-200 transition-colors text-sm whitespace-nowrap"
          >
            <LogOut size={18} />
            <span className="font-medium hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {/* Search Header */}
      <div className="relative mb-4 sm:mb-6">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-cyra-muted dark:text-slate-400">
          <Search size={18} />
        </div>
        <input 
          type="text" 
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder="Search meals, drinks, recipes..." 
          className="w-full pl-11 pr-4 py-3 sm:py-3.5 bg-cyra-card dark:bg-slate-800 border border-cyra-muted/10 dark:border-slate-700 rounded-2xl text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyra-text focus:border-transparent placeholder:text-cyra-muted dark:placeholder:text-slate-500 transition-all shadow-sm"
        />
        {searchQuery && (
          <button
            onClick={clearSearch}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-cyra-muted dark:text-slate-400 hover:text-cyra-text dark:hover:text-slate-200"
          >
            ✕
          </button>
        )}
      </div>

      {/* Search Results Section */}
      {isSearching && (
        <section className="mb-6 sm:mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg sm:text-xl font-serif font-bold text-cyra-text dark:text-slate-100">
              Search Results ({searchResults.length})
            </h2>
            <button
              onClick={clearSearch}
              className="text-sm text-cyra-muted dark:text-slate-400 hover:text-cyra-text dark:hover:text-slate-200"
            >
              Clear
            </button>
          </div>
          
          {isLoadingMenu ? (
            <div className="text-center py-12 bg-cyra-card dark:bg-slate-800 rounded-2xl border border-cyra-muted/10 dark:border-slate-700">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyra-text dark:border-slate-400 mx-auto mb-4"></div>
              <p className="text-cyra-muted dark:text-slate-400">Loading menu items...</p>
            </div>
          ) : searchResults.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
              {searchResults.map(item => {
                const itemPhase = Object.values(PHASES).find(p => p.id === item.phase);
                const inCart = cart.find(cartItem => cartItem.id === item.id);
                return (
                  <div key={item.id} className="bg-cyra-card border border-cyra-muted/10 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all">
                    <div className={`h-24 sm:h-32 ${itemPhase?.lightBgClass} flex items-center justify-center relative`}>
                      <button
                        onClick={() => toggleFavorite(item.id)}
                        className="absolute top-2 right-2 bg-white/80 backdrop-blur p-1 sm:p-1.5 rounded-full hover:bg-white transition-colors"
                      >
                        <Heart size={12} fill={favorites.has(item.id) ? '#ef4444' : 'none'} className={favorites.has(item.id) ? 'text-red-500' : 'text-cyra-muted'} />
                      </button>
                      <span className="text-3xl sm:text-4xl">{item.emoji}</span>
                    </div>
                    <div className="p-3 sm:p-4">
                      <div className="flex items-start justify-between mb-1">
                        <div className="flex-1">
                          <h4 className="font-serif font-semibold text-cyra-text text-xs sm:text-sm line-clamp-2">{item.name}</h4>
                          {item.restaurantName && (
                            <p className="text-[10px] sm:text-xs text-gray-600 mt-1 flex items-center font-medium">
                              <MapPin size={11} className="mr-1 flex-shrink-0" />
                              <span className="truncate">{item.restaurantName}</span>
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-1.5 sm:space-x-2 mb-2">
                        <div className="flex items-center">
                          <Star size={9} fill="#fbbf24" className="text-yellow-400" />
                          <span className="text-[10px] sm:text-xs font-semibold text-cyra-text ml-0.5 sm:ml-1">{item.rating}</span>
                        </div>
                        <span className="text-[10px] sm:text-xs text-cyra-muted">•</span>
                        <span className="text-[10px] sm:text-xs text-cyra-muted">{item.time}</span>
                      </div>
                      <p className="text-[9px] sm:text-[10px] text-cyra-muted line-clamp-2 mb-2 sm:mb-3 font-medium">{item.benefit}</p>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-base sm:text-lg font-bold text-cyra-text">₹{item.price}</span>
                        </div>
                        {inCart ? (
                          <div className={`flex items-center space-x-1.5 sm:space-x-2 ${currentPhase.bgClass} text-white rounded-lg px-1.5 sm:px-2 py-1`}>
                            <button onClick={() => updateQuantity(item.id, -1)} className="font-bold text-sm">−</button>
                            <span className="font-semibold text-xs sm:text-sm min-w-[16px] sm:min-w-[20px] text-center">{inCart.quantity}</span>
                            <button onClick={() => updateQuantity(item.id, 1)} className="font-bold text-sm">+</button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(item)}
                            className={`px-3 sm:px-4 py-1 sm:py-1.5 ${currentPhase.bgClass} text-white rounded-lg text-[10px] sm:text-xs font-medium hover:opacity-90 transition-all`}
                          >
                            Add
                          </button>
                        )}
                      </div>
                      
                      <div className="mt-2 pt-2 border-t border-cyra-muted/10">
                        <div className="flex items-center justify-between">
                          <span className={`text-[7px] sm:text-[8px] uppercase tracking-widest font-bold px-1 sm:px-1.5 py-0.5 rounded ${itemPhase?.textClass} border border-current`}>
                            {itemPhase?.name}
                          </span>
                          {item.source === 'merchant' && (
                            <span className="text-[7px] sm:text-[8px] uppercase tracking-widest font-bold px-1 sm:px-1.5 py-0.5 rounded bg-green-100 text-green-700 border border-green-300">
                              Merchant
                            </span>
                          )}
                        </div>
                        {/* Debug info - remove after testing */}
                        {item.source === 'merchant' && (
                          <div className="mt-1 text-[8px] text-red-500">
                            RestName: {item.restaurantName || 'MISSING'}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 bg-cyra-card dark:bg-slate-800 rounded-2xl border border-cyra-muted/10 dark:border-slate-700">
              <Search size={48} className="text-cyra-muted dark:text-slate-500 mx-auto mb-4" />
              <p className="text-cyra-muted dark:text-slate-400">No items found for "{searchQuery}"</p>
              <p className="text-xs text-cyra-muted dark:text-slate-500 mt-2">Try searching for drinks, recipes, or cycle phases</p>
            </div>
          )}
        </section>
      )}

      {/* Only show these sections when not searching */}
      {!isSearching && (
        <>

      {/* Delivery Info Banner */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-3 sm:p-4 mb-4 sm:mb-6 border border-green-200">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center space-x-3">
            <div className="bg-green-500 text-white p-2 rounded-full">
              <Truck size={16} />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-semibold text-green-900">Free Delivery on orders above ₹199</p>
              <p className="text-xs text-green-700">Delivered in 30-45 mins</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-green-700">Rating</p>
            <div className="flex items-center space-x-1">
              <Star size={14} fill="#22c55e" className="text-green-500" />
              <span className="text-sm font-bold text-green-900">4.6</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 sm:space-x-3 overflow-x-auto hide-scrollbar mb-6 sm:mb-8 pb-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors border
              ${activeTab === tab.id 
                ? 'bg-cyra-text text-white border-cyra-text shadow-sm' 
                : 'bg-transparent border-cyra-muted/20 text-cyra-muted hover:border-cyra-muted'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Today's Pick (Similar to Uber Eats featured item) */}
      <section className="mb-8 sm:mb-10">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-cyra-text mb-3 sm:mb-4">Today's Special</h2>
        {todaysPick && (
          <div className="bg-cyra-card rounded-[2rem] overflow-hidden border border-cyra-muted/10 shadow-md transform hover:scale-[1.01] transition-transform">
            <div className={`h-40 sm:h-48 w-full ${currentPhase.lightBgClass} flex items-center justify-center relative`}>
               <div className="absolute top-3 sm:top-4 left-3 sm:left-4 bg-white/80 backdrop-blur px-2 sm:px-3 py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-cyra-text shadow-sm flex items-center">
                 <Zap size={10} fill="currentColor" className="mr-1"/> Today's Pick
               </div>
               <button
                 onClick={() => toggleFavorite(todaysPick.id)}
                 className="absolute top-3 sm:top-4 right-3 sm:right-4 bg-white/80 backdrop-blur p-1.5 sm:p-2 rounded-full hover:bg-white transition-colors"
               >
                 <Heart size={14} sm:size={16} fill={favorites.has(todaysPick.id) ? '#ef4444' : 'none'} className={favorites.has(todaysPick.id) ? 'text-red-500' : 'text-cyra-muted'} />
               </button>
               <span className="text-5xl sm:text-6xl filter drop-shadow-md">{todaysPick.emoji}</span>
            </div>
            
            <div className="p-4 sm:p-6">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-cyra-text">{todaysPick.name}</h3>
                  <div className="flex items-center space-x-2 mt-1">
                    <div className="flex items-center">
                      <Star size={12} fill="#fbbf24" className="text-yellow-400" />
                      <span className="text-xs font-semibold text-cyra-text ml-1">{todaysPick.rating}</span>
                    </div>
                    <span className="text-xs text-cyra-muted">•</span>
                    <span className="text-xs text-cyra-muted">{todaysPick.time} prep</span>
                  </div>
                </div>
                <span className={`text-[9px] sm:text-[10px] uppercase font-bold tracking-widest px-2 py-1 rounded ${currentPhase.bgClass} text-white`}>
                  {currentPhase.name}
                </span>
              </div>
              <p className="text-sm font-medium text-cyra-text/70 mb-4">{todaysPick.benefit}</p>
              
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center space-x-2">
                  <span className="text-xl sm:text-2xl font-bold text-cyra-text">₹{todaysPick.price}</span>
                  <span className="text-xs text-cyra-muted line-through">₹{Math.round(todaysPick.price * 1.3)}</span>
                </div>
                {cart.find(cartItem => cartItem.id === todaysPick.id) ? (
                  <div className={`flex items-center space-x-3 ${currentPhase.bgClass} text-white rounded-xl px-4 py-2.5 sm:py-3`}>
                    <button 
                      onClick={() => updateQuantity(todaysPick.id, -1)} 
                      className="font-bold text-lg sm:text-xl hover:scale-110 transition-transform"
                    >
                      −
                    </button>
                    <span className="font-bold text-base sm:text-lg min-w-[30px] text-center">
                      {cart.find(cartItem => cartItem.id === todaysPick.id).quantity}
                    </span>
                    <button 
                      onClick={() => updateQuantity(todaysPick.id, 1)} 
                      className="font-bold text-lg sm:text-xl hover:scale-110 transition-transform"
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => addToCart(todaysPick)}
                    className={`flex items-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 ${currentPhase.bgClass} text-white rounded-xl font-medium tracking-wide shadow-sm hover:opacity-90 transition-all text-sm`}
                  >
                    <Plus size={16} />
                    <span>Add to Cart</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Menu Grid */}
      <section>
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 className="text-lg sm:text-xl font-serif font-bold text-cyra-text">
            All Items ({filteredItems.length})
            {merchantMenuItems.length > 0 && (
              <span className="ml-2 text-xs text-green-600 font-normal">
                • {merchantMenuItems.length} from merchant
              </span>
            )}
          </h2>
          {isLoadingMenu && (
            <div className="flex items-center space-x-2 text-xs text-cyra-muted">
              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-cyra-text"></div>
              <span>Loading...</span>
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {filteredItems.map(item => {
            const itemPhase = Object.values(PHASES).find(p => p.id === item.phase);
            const inCart = cart.find(cartItem => cartItem.id === item.id);
            return (
              <div key={item.id} className="bg-cyra-card border border-cyra-muted/10 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all">
                <div className={`h-24 sm:h-32 ${itemPhase?.lightBgClass} flex items-center justify-center relative`}>
                  <button
                    onClick={() => toggleFavorite(item.id)}
                    className="absolute top-2 right-2 bg-white/80 backdrop-blur p-1 sm:p-1.5 rounded-full hover:bg-white transition-colors"
                  >
                    <Heart size={12} sm:size={14} fill={favorites.has(item.id) ? '#ef4444' : 'none'} className={favorites.has(item.id) ? 'text-red-500' : 'text-cyra-muted'} />
                  </button>
                  <span className="text-3xl sm:text-4xl">{item.emoji}</span>
                </div>
                <div className="p-3 sm:p-4">
                  <div className="flex items-start justify-between mb-1">
                    <div className="flex-1">
                      <h4 className="font-serif font-semibold text-cyra-text text-xs sm:text-sm line-clamp-2">{item.name}</h4>
                      {item.restaurantName && (
                        <p className="text-[10px] sm:text-xs text-gray-600 mt-1 flex items-center font-medium">
                          <MapPin size={11} className="mr-1 flex-shrink-0" />
                          <span className="truncate">{item.restaurantName}</span>
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-1.5 sm:space-x-2 mb-2">
                    <div className="flex items-center">
                      <Star size={9} sm:size={10} fill="#fbbf24" className="text-yellow-400" />
                      <span className="text-[10px] sm:text-xs font-semibold text-cyra-text ml-0.5 sm:ml-1">{item.rating}</span>
                    </div>
                    <span className="text-[10px] sm:text-xs text-cyra-muted">•</span>
                    <span className="text-[10px] sm:text-xs text-cyra-muted">{item.time}</span>
                  </div>
                  <p className="text-[9px] sm:text-[10px] text-cyra-muted line-clamp-2 mb-2 sm:mb-3 font-medium">{item.benefit}</p>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-base sm:text-lg font-bold text-cyra-text">₹{item.price}</span>
                    </div>
                    {inCart ? (
                      <div className={`flex items-center space-x-1.5 sm:space-x-2 ${currentPhase.bgClass} text-white rounded-lg px-1.5 sm:px-2 py-1`}>
                        <button onClick={() => updateQuantity(item.id, -1)} className="font-bold text-sm">−</button>
                        <span className="font-semibold text-xs sm:text-sm min-w-[16px] sm:min-w-[20px] text-center">{inCart.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} className="font-bold text-sm">+</button>
                      </div>
                    ) : (
                      <button
                        onClick={() => addToCart(item)}
                        className={`px-3 sm:px-4 py-1 sm:py-1.5 ${currentPhase.bgClass} text-white rounded-lg text-[10px] sm:text-xs font-medium hover:opacity-90 transition-all`}
                      >
                        Add
                      </button>
                    )}
                  </div>
                  
                  <div className="mt-2 pt-2 border-t border-cyra-muted/10">
                    <div className="flex items-center justify-between">
                      <span className={`text-[7px] sm:text-[8px] uppercase tracking-widest font-bold px-1 sm:px-1.5 py-0.5 rounded ${itemPhase?.textClass} border border-current`}>
                        {itemPhase?.name}
                      </span>
                      {item.source === 'merchant' && (
                        <span className="text-[7px] sm:text-[8px] uppercase tracking-widest font-bold px-1 sm:px-1.5 py-0.5 rounded bg-green-100 text-green-700 border border-green-300">
                          Merchant
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>
      </>
      )}

      {/* Cart Sidebar */}
      {showCart && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={() => setShowCart(false)}
          ></div>
          <div className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white z-50 shadow-2xl overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-serif font-bold text-cyra-text">Your Cart</h2>
                <button
                  onClick={() => setShowCart(false)}
                  className="text-cyra-muted hover:text-cyra-text"
                >
                  ✕
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart size={48} className="text-cyra-muted mx-auto mb-4" />
                  <p className="text-cyra-muted">Your cart is empty</p>
                  <p className="text-xs text-cyra-muted mt-2">Add items to get started</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {cart.map(item => (
                      <div key={item.id} className="flex items-center space-x-4 bg-cyra-bg rounded-xl p-4">
                        <div className="text-3xl">{item.emoji}</div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-cyra-text text-sm truncate">{item.name}</h4>
                          <p className="text-xs text-cyra-muted">₹{item.price} each</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-6 h-6 bg-cyra-muted/20 rounded-full flex items-center justify-center text-cyra-text font-bold hover:bg-cyra-muted/30"
                          >
                            −
                          </button>
                          <span className="font-semibold text-cyra-text min-w-[20px] text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className={`w-6 h-6 ${currentPhase.bgClass} text-white rounded-full flex items-center justify-center font-bold hover:opacity-90`}
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-500 hover:text-red-600 text-xs"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-cyra-muted/20 pt-4 space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-cyra-muted">Subtotal</span>
                      <span className="font-semibold text-cyra-text">₹{cartTotal}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-cyra-muted">Delivery Fee</span>
                      <span className="font-semibold text-cyra-text">{cartTotal >= 199 ? 'FREE' : '₹40'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-cyra-muted">Taxes</span>
                      <span className="font-semibold text-cyra-text">₹{Math.round(cartTotal * 0.05)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t border-cyra-muted/20 pt-3">
                      <span className="text-cyra-text">Total</span>
                      <span className="text-cyra-text">₹{cartTotal + (cartTotal >= 199 ? 0 : 40) + Math.round(cartTotal * 0.05)}</span>
                    </div>
                  </div>

                  <button 
                    onClick={handlePlaceOrder}
                    disabled={cart.length === 0}
                    className={`w-full mt-6 ${currentPhase.bgClass} text-white py-4 rounded-xl font-bold text-lg hover:opacity-90 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    Place Order
                  </button>

                  {cartTotal < 199 && (
                    <p className="text-xs text-center text-cyra-muted mt-3">
                      Add ₹{199 - cartTotal} more for free delivery
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </>
      )}

      {/* Address Modal */}
      {showAddressModal && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={() => setShowAddressModal(false)}
          ></div>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-serif font-bold text-cyra-text">Delivery Address</h2>
                <button
                  onClick={() => setShowAddressModal(false)}
                  className="text-cyra-muted hover:text-cyra-text"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-cyra-text mb-2">
                    Street Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={deliveryAddress.address}
                    onChange={(e) => setDeliveryAddress({...deliveryAddress, address: e.target.value})}
                    placeholder="House no., Building name, Street"
                    className="w-full px-4 py-3 bg-cyra-card border border-cyra-muted/10 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyra-text focus:border-transparent"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-cyra-text mb-2">
                      City <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={deliveryAddress.city}
                      onChange={(e) => setDeliveryAddress({...deliveryAddress, city: e.target.value})}
                      placeholder="City"
                      className="w-full px-4 py-3 bg-cyra-card border border-cyra-muted/10 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyra-text focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-cyra-text mb-2">
                      State
                    </label>
                    <input
                      type="text"
                      value={deliveryAddress.state}
                      onChange={(e) => setDeliveryAddress({...deliveryAddress, state: e.target.value})}
                      placeholder="State"
                      className="w-full px-4 py-3 bg-cyra-card border border-cyra-muted/10 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyra-text focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-cyra-text mb-2">
                    Pincode <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={deliveryAddress.pincode}
                    onChange={(e) => setDeliveryAddress({...deliveryAddress, pincode: e.target.value})}
                    placeholder="6-digit pincode"
                    maxLength="6"
                    className="w-full px-4 py-3 bg-cyra-card border border-cyra-muted/10 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-cyra-text focus:border-transparent"
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-4">
                  <p className="text-xs text-blue-800">
                    <strong>Note:</strong> Please provide accurate delivery address. This will be shared with the merchant for delivery.
                  </p>
                </div>

                <button
                  onClick={handleAddressSubmit}
                  className={`w-full mt-6 ${currentPhase.bgClass} text-white py-4 rounded-xl font-bold text-lg hover:opacity-90 transition-all shadow-lg`}
                >
                  Confirm & Place Order
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Menu;
