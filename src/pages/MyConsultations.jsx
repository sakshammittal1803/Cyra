import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, MessageCircle, Clock, CheckCircle, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { db } from '../config/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';

const MyConsultations = () => {
  const navigate = useNavigate();
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, active, completed
  const [expandedId, setExpandedId] = useState(null);
  const [chatHistory, setChatHistory] = useState({});

  // In real app, get patient ID from auth context
  const patientId = 'patient_123';
  const patientName = 'Sarah Williams';

  useEffect(() => {
    console.log('Fetching consultations for patient:', patientName);

    const q = query(
      collection(db, 'consultations'),
      where('patientName', '==', patientName),
      orderBy('bookingTime', 'desc')
    );

    const unsubscribe = onSnapshot(q, 
      (querySnapshot) => {
        const consultationsList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        console.log('Fetched consultations:', consultationsList);
        setConsultations(consultationsList);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching consultations:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [patientName]);

  const filteredConsultations = consultations.filter(consultation => {
    if (filter === 'active') {
      return consultation.status === 'pending' || consultation.status === 'active';
    } else if (filter === 'completed') {
      return consultation.status === 'completed';
    }
    return true; // all
  });

  const handleContinueChat = (consultation) => {
    navigate('/consult-chat', {
      state: {
        doctor: consultation.doctor,
        booking: {
          ...consultation,
          consultationId: consultation.id
        }
      }
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return { text: 'Pending', color: 'bg-yellow-100 text-yellow-700' };
      case 'active':
        return { text: 'Active', color: 'bg-green-100 text-green-700' };
      case 'completed':
        return { text: 'Completed', color: 'bg-gray-100 text-gray-700' };
      default:
        return { text: status, color: 'bg-gray-100 text-gray-700' };
    }
  };

  const formatTimeRemaining = (seconds) => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    return `${mins} min remaining`;
  };

  const toggleExpand = (consultationId) => {
    if (expandedId === consultationId) {
      setExpandedId(null);
    } else {
      setExpandedId(consultationId);
      // Fetch chat history if not already loaded
      if (!chatHistory[consultationId]) {
        fetchChatHistory(consultationId);
      }
    }
  };

  const fetchChatHistory = (consultationId) => {
    const q = query(
      collection(db, 'consultations', consultationId, 'messages'),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, 
      (querySnapshot) => {
        const messages = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setChatHistory(prev => ({
          ...prev,
          [consultationId]: messages
        }));
      },
      (error) => {
        console.error('Error fetching chat history:', error);
      }
    );

    return unsubscribe;
  };

  return (
    <div className="min-h-screen bg-cyra-bg dark:bg-slate-900 pb-32">
      {/* Header */}
      <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-gray-200 dark:border-slate-700 px-4 sm:px-6 py-4 shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center space-x-3 sm:space-x-4">
          <button
            onClick={() => navigate('/home')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full transition-colors flex-shrink-0"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700 dark:text-slate-300" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-gray-900 dark:text-slate-100 truncate">My Consultations</h1>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">View and continue your consultations</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Filter Tabs */}
        <div className="flex space-x-2 mb-4 sm:mb-6 bg-white dark:bg-slate-800 rounded-xl p-2 shadow-sm overflow-x-auto">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 min-w-[80px] px-3 sm:px-4 py-2 rounded-lg font-medium text-xs sm:text-sm transition-colors whitespace-nowrap ${
              filter === 'all'
                ? 'bg-purple-500 text-white'
                : 'text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`flex-1 min-w-[80px] px-3 sm:px-4 py-2 rounded-lg font-medium text-xs sm:text-sm transition-colors whitespace-nowrap ${
              filter === 'active'
                ? 'bg-purple-500 text-white'
                : 'text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            Active
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`flex-1 min-w-[80px] px-3 sm:px-4 py-2 rounded-lg font-medium text-xs sm:text-sm transition-colors whitespace-nowrap ${
              filter === 'completed'
                ? 'bg-purple-500 text-white'
                : 'text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700'
            }`}
          >
            Completed
          </button>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
            <p className="mt-4 text-gray-600 dark:text-slate-400">Loading consultations...</p>
          </div>
        ) : filteredConsultations.length === 0 ? (
          /* Empty State */
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 shadow-lg border border-gray-100 dark:border-slate-700 text-center">
            <div className="w-20 h-20 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="w-10 h-10 text-purple-500 dark:text-purple-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-slate-100 mb-2">
              {filter === 'active' ? 'No Active Consultations' : filter === 'completed' ? 'No Completed Consultations' : 'No Consultations Yet'}
            </h3>
            <p className="text-gray-600 dark:text-slate-400 mb-6">
              {filter === 'all' 
                ? "You haven't booked any consultations yet. Start by consulting with our expert doctors."
                : filter === 'active'
                  ? "You don't have any active consultations at the moment."
                  : "You haven't completed any consultations yet."}
            </p>
            {filter === 'all' && (
              <button
                onClick={() => navigate('/consultant')}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:opacity-90 transition-all shadow-md"
              >
                Book Consultation
              </button>
            )}
          </div>
        ) : (
          /* Consultations List */
          <div className="space-y-4">
            {filteredConsultations.map((consultation) => {
              const statusBadge = getStatusBadge(consultation.status);
              const isActive = consultation.status === 'pending' || consultation.status === 'active';

              return (
                <div
                  key={consultation.id}
                  className="bg-white dark:bg-slate-800 rounded-xl sm:rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 dark:border-slate-700"
                >
                  <div className="p-4 sm:p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3 sm:mb-4 gap-2">
                      <div className="flex items-center space-x-3 sm:space-x-4 flex-1 min-w-0">
                        <div className="text-3xl sm:text-4xl flex-shrink-0">{consultation.doctor?.image || '👩‍⚕️'}</div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-lg sm:text-xl font-serif font-bold text-gray-900 dark:text-slate-100 truncate">
                            {consultation.doctor?.name || 'Doctor'}
                          </h3>
                          <p className="text-purple-600 dark:text-purple-400 font-medium text-xs sm:text-sm truncate">
                            {consultation.doctor?.specialty || 'Specialist'}
                          </p>
                        </div>
                      </div>
                      <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${statusBadge.color}`}>
                        {statusBadge.text}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
                      <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-600">
                        <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                        <span className="truncate">{consultation.messages || 10} messages</span>
                      </div>
                      <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-600">
                        <Calendar className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                        <span className="truncate">{new Date(consultation.bookingTime).toLocaleDateString()}</span>
                      </div>
                      <div className="text-xs sm:text-sm">
                        <span className="text-gray-600">Fee: </span>
                        <span className="font-bold text-gray-900">₹{consultation.fee}</span>
                      </div>
                      {isActive && (
                        <div className="text-xs sm:text-sm">
                          <span className="text-gray-600">Used: </span>
                          <span className="font-bold text-green-600 truncate">
                            {consultation.messagesUsed || 0}/{consultation.messages || 10}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Description */}
                    {consultation.description && (
                      <div className="mb-3 sm:mb-4">
                        <p className="text-xs sm:text-sm text-gray-600 line-clamp-2">
                          <span className="font-medium text-gray-700">Issue: </span>
                          {consultation.description}
                        </p>
                      </div>
                    )}

                    {/* Action Button */}
                    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                      <button
                        onClick={() => handleContinueChat(consultation)}
                        className={`flex-1 px-3 sm:px-4 py-2 sm:py-3 rounded-xl font-semibold text-xs sm:text-sm transition-all shadow-md flex items-center justify-center space-x-2 ${
                          isActive
                            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:opacity-90'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span>
                          {consultation.status === 'completed' 
                            ? 'View Chat' 
                            : consultation.status === 'active'
                              ? 'Continue Chat'
                              : 'Start Chat'}
                        </span>
                      </button>
                      
                      {/* View History Button */}
                      <button
                        onClick={() => toggleExpand(consultation.id)}
                        className="px-3 sm:px-4 py-2 sm:py-3 bg-white border-2 border-purple-200 text-purple-600 rounded-xl font-semibold text-xs sm:text-sm hover:bg-purple-50 transition-all flex items-center justify-center space-x-2"
                      >
                        {expandedId === consultation.id ? (
                          <>
                            <ChevronUp className="w-4 h-4 sm:w-5 sm:h-5" />
                            <span>Hide</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5" />
                            <span>History</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Chat History - Expandable */}
                    {expandedId === consultation.id && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <h4 className="text-xs sm:text-sm font-semibold text-gray-900 mb-3">Chat History</h4>
                        {chatHistory[consultation.id] ? (
                          chatHistory[consultation.id].length > 0 ? (
                            <div className="space-y-2 sm:space-y-3 max-h-96 overflow-y-auto">
                              {chatHistory[consultation.id].map((msg) => (
                                <div
                                  key={msg.id}
                                  className={`flex ${msg.sender === 'patient' ? 'justify-end' : 'justify-start'}`}
                                >
                                  <div
                                    className={`max-w-[85%] sm:max-w-[70%] ${
                                      msg.sender === 'patient'
                                        ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white'
                                        : 'bg-gray-100 text-gray-900'
                                    } px-3 sm:px-4 py-2 rounded-2xl`}
                                  >
                                    <p className="text-xs sm:text-sm leading-relaxed break-words">{msg.text}</p>
                                    <p className={`text-xs mt-1 ${
                                      msg.sender === 'patient' ? 'text-purple-100' : 'text-gray-500'
                                    } text-right`}>
                                      {msg.time}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs sm:text-sm text-gray-500 text-center py-4">No messages yet</p>
                          )
                        ) : (
                          <div className="text-center py-4">
                            <div className="inline-block animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 border-b-2 border-purple-500"></div>
                            <p className="text-xs sm:text-sm text-gray-500 mt-2">Loading messages...</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default MyConsultations;
