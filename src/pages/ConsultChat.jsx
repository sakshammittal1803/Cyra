import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, Send, Paperclip, Smile } from 'lucide-react';
import { db } from '../config/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, doc, updateDoc } from 'firebase/firestore';

const ConsultChat = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const doctor = location.state?.doctor;
  const booking = location.state?.booking;
  
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);
  const [chatEnded, setChatEnded] = useState(false);
  const [chatStarted, setChatStarted] = useState(false);
  const lastActivityRef = useRef(Date.now());
  const consultationId = booking?.consultationId;
  const lastSaveRef = useRef(Date.now());
  const [chatTokens, setChatTokens] = useState(booking?.tokens || 100); // Initialize from booking
  const [messagesUsed, setMessagesUsed] = useState(0); // Track messages sent
  const [wordCount, setWordCount] = useState(0); // Track current message word count
  const MAX_WORDS_PER_MESSAGE = 80;
  const MAX_MESSAGES = booking?.messages || 10; // Get from booking
  const TOKENS_PER_MESSAGE = 10;

  // Load initial tokens from Firebase
  useEffect(() => {
    if (!consultationId) return;

    const consultationRef = doc(db, 'consultations', consultationId);
    
    // Get the consultation document to check for saved tokens
    const unsubscribe = onSnapshot(consultationRef, (docSnapshot) => {
      if (docSnapshot.exists()) {
        const data = docSnapshot.data();
        
        // Load chat tokens and messages used
        if (data.chatTokens !== undefined) {
          setChatTokens(data.chatTokens);
        }
        if (data.messagesUsed !== undefined) {
          setMessagesUsed(data.messagesUsed);
        }

        // Sync chat started state from Firebase
        if (data.chatStarted) {
          if (!chatStarted) {
            console.log('Chat already started');
            setChatStarted(true);
          }
        }

        // Check if chat ended (tokens exhausted)
        if (data.status === 'completed' || data.chatTokens <= 0) {
          setChatEnded(true);
        }
      }
    });

    return () => unsubscribe();
  }, [consultationId, chatStarted]);

  // Fetch messages in real-time
  useEffect(() => {
    if (!consultationId) {
      console.error('No consultation ID found');
      return;
    }

    console.log('Setting up message listener for consultation:', consultationId);

    const q = query(
      collection(db, 'consultations', consultationId, 'messages'),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, 
      (querySnapshot) => {
        const messagesList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        console.log('Fetched messages:', messagesList);
        setMessages(messagesList);
      },
      (error) => {
        console.error('Error fetching messages:', error);
      }
    );

    return () => unsubscribe();
  }, [consultationId]);

  // Save tokens to Firebase periodically
  useEffect(() => {
    if (!consultationId || chatEnded) return;

    const saveInterval = setInterval(() => {
      // Save every 5 seconds
      if (Date.now() - lastSaveRef.current >= 5000) {
        updateDoc(doc(db, 'consultations', consultationId), {
          chatTokens: chatTokens,
          messagesUsed: messagesUsed,
          lastUpdated: new Date().toISOString()
        }).then(() => {
          lastSaveRef.current = Date.now();
          console.log('Saved tokens:', { chatTokens, messagesUsed });
        }).catch(error => {
          console.error('Error saving tokens:', error);
        });
      }
    }, 5000);

    return () => clearInterval(saveInterval);
  }, [consultationId, chatTokens, messagesUsed, chatEnded]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    // Check if patient has tokens remaining
    if (messagesUsed >= MAX_MESSAGES || chatTokens < TOKENS_PER_MESSAGE) {
      alert(`You've reached your message limit (${MAX_MESSAGES} messages). Please wait for the doctor's response or end the consultation.`);
      return;
    }

    if (message.trim() && !chatEnded && consultationId) {
      // Start chat on first message
      if (!chatStarted) {
        setChatStarted(true);
        // Mark chat as started in Firebase
        try {
          await updateDoc(doc(db, 'consultations', consultationId), {
            chatStarted: true,
            chatTokens: chatTokens,
            messagesUsed: 0
          });
        } catch (error) {
          console.error('Error updating consultation:', error);
        }
      }
      
      lastActivityRef.current = Date.now();
      
      try {
        // Deduct tokens for patient message
        const newTokens = chatTokens - TOKENS_PER_MESSAGE;
        const newMessagesUsed = messagesUsed + 1;
        
        setChatTokens(newTokens);
        setMessagesUsed(newMessagesUsed);
        
        // Add message to Firestore
        await addDoc(collection(db, 'consultations', consultationId, 'messages'), {
          text: message,
          sender: 'patient',
          senderName: booking?.patientName || 'Patient',
          timestamp: serverTimestamp(),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        
        // Update tokens in Firebase
        await updateDoc(doc(db, 'consultations', consultationId), {
          chatTokens: newTokens,
          messagesUsed: newMessagesUsed,
          status: newTokens <= 0 ? 'completed' : 'active'
        });
        
        // Check if tokens exhausted
        if (newTokens <= 0) {
          setChatEnded(true);
        }
        
        setMessage('');
        setWordCount(0);
      } catch (error) {
        console.error('Error sending message:', error);
        alert('Failed to send message. Please try again.');
      }
    }
  };

  // Handle message input with word count
  const handleMessageChange = (e) => {
    const text = e.target.value;
    const words = text.trim().split(/\s+/).filter(word => word.length > 0);
    const count = words.length;
    
    // Only update if within word limit
    if (count <= MAX_WORDS_PER_MESSAGE) {
      setMessage(text);
      setWordCount(count);
    } else {
      // Truncate to max words
      const truncated = words.slice(0, MAX_WORDS_PER_MESSAGE).join(' ');
      setMessage(truncated);
      setWordCount(MAX_WORDS_PER_MESSAGE);
    }
  };

  const handleEndChat = () => {
    if (window.confirm('Are you sure you want to end this consultation?')) {
      localStorage.removeItem('active_chat_booking');
      navigate('/consultant');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4 shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center space-x-2 sm:space-x-4">
          <button
            onClick={() => navigate(-1)}
            className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700" />
          </button>
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-xl sm:text-2xl flex-shrink-0">
            {doctor?.image || '👩‍⚕️'}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900 truncate">{doctor?.name || 'Dr. Sarah Johnson'}</h2>
            <p className="text-xs sm:text-sm text-gray-600">{doctor?.specialty || 'Gynecologist'}</p>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
            {/* Token/Message Counter */}
            <div className="px-2 sm:px-3 py-1.5 sm:py-2 rounded-full bg-blue-100 text-blue-700 font-semibold text-xs sm:text-sm flex items-center space-x-1">
              <span>💬</span>
              <span className="whitespace-nowrap">{messagesUsed}/{MAX_MESSAGES}</span>
            </div>
            
            {/* Online Status */}
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${chatEnded ? 'bg-gray-400' : 'bg-green-500'}`}></div>
              <span className={`text-sm font-medium ${chatEnded ? 'text-gray-500' : 'text-green-600'}`}>
                {chatEnded ? 'Ended' : 'Active'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-6 pb-24 sm:pb-32">
        <div className="max-w-4xl mx-auto space-y-3 sm:space-y-4">
          {/* Booking Info Banner */}
          {booking && (
            <div className={`border rounded-xl p-4 mb-4 ${
              chatEnded 
                ? 'bg-red-50 border-red-200' 
                : 'bg-purple-50 border-purple-200'
            }`}>
              <p className={`text-sm ${
                chatEnded 
                  ? 'text-red-900' 
                  : 'text-purple-900'
              }`}>
                <span className="font-semibold">Message Package:</span> {booking.messages} messages ({booking.tokens} tokens) | 
                <span className="font-semibold"> Fee Paid:</span> ₹{booking.fee}
                <br />
                <span className="font-semibold">Messages Remaining:</span> {MAX_MESSAGES - messagesUsed} of {MAX_MESSAGES} | 
                <span className="font-semibold"> Tokens:</span> {chatTokens}/{booking.tokens || 100}
                {!chatStarted && (
                  <span className="block mt-2 font-semibold text-purple-700">
                    💬 You have {MAX_MESSAGES} messages ({TOKENS_PER_MESSAGE} tokens each). Each message limited to 80 words.
                  </span>
                )}
                {chatEnded && chatTokens <= 0 && (
                  <span className="block mt-2 font-semibold text-red-700">
                    ⚠️ You've used all your message tokens. The consultation has ended.
                  </span>
                )}
              </p>
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id}>
              <div
                className={`flex ${msg.sender === 'patient' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-md ${
                    msg.sender === 'patient'
                      ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white'
                      : 'bg-white text-gray-900 shadow-sm border border-gray-100'
                  } px-4 py-3 rounded-2xl`}
                >
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                  <p className={`text-xs mt-1 ${
                    msg.sender === 'patient' ? 'text-purple-100' : 'text-gray-500'
                  } text-right`}>
                    {msg.time}
                  </p>
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input */}
      <footer className="bg-white border-t border-gray-200 px-4 sm:px-6 py-3 sm:py-4 fixed bottom-0 left-0 right-0">
        <div className="max-w-4xl mx-auto">
          {chatEnded && (
            <div className="bg-red-50 border border-red-200 rounded-lg sm:rounded-xl p-2 sm:p-3 mb-2 sm:mb-3">
              <p className="text-red-900 font-semibold text-xs sm:text-sm text-center">
                {chatTokens <= 0 
                  ? 'Message Limit Reached - Chat is now read-only' 
                  : 'Consultation Time Ended - Chat is now read-only'}
              </p>
            </div>
          )}
          
          {/* Word Count Indicator */}
          {!chatEnded && message.length > 0 && (
            <div className="mb-2 flex justify-between items-center">
              <span className={`text-xs ${
                wordCount >= MAX_WORDS_PER_MESSAGE 
                  ? 'text-red-600 font-semibold' 
                  : wordCount >= MAX_WORDS_PER_MESSAGE * 0.8 
                    ? 'text-orange-600' 
                    : 'text-gray-500'
              }`}>
                {wordCount}/{MAX_WORDS_PER_MESSAGE} words
                {wordCount >= MAX_WORDS_PER_MESSAGE && ' (limit reached)'}
              </span>
              <span className="text-xs text-gray-500">
                {messagesUsed}/{MAX_MESSAGES} messages used
              </span>
            </div>
          )}
          
          <div className="flex items-center space-x-2 sm:space-x-3">
            <button 
              disabled={chatEnded}
              className={`p-1.5 sm:p-2 rounded-full transition-colors ${
                chatEnded ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'
              }`}
            >
              <Paperclip className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
            </button>
            <button 
              disabled={chatEnded}
              className={`p-1.5 sm:p-2 rounded-full transition-colors hidden sm:block ${
                chatEnded ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'
              }`}
            >
              <Smile className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
            </button>
            <input
              type="text"
              value={message}
              onChange={handleMessageChange}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder={
                chatEnded 
                  ? (chatTokens <= 0 ? "Message limit reached" : "Consultation ended") 
                  : `Type your message (max ${MAX_WORDS_PER_MESSAGE} words)...`
              }
              disabled={chatEnded}
              className={`flex-1 px-3 sm:px-4 py-2 sm:py-3 rounded-full focus:outline-none text-sm sm:text-base text-gray-900 ${
                chatEnded 
                  ? 'bg-gray-200 cursor-not-allowed' 
                  : 'bg-gray-100 focus:ring-2 focus:ring-purple-500'
              }`}
            />
            <button
              onClick={handleSend}
              disabled={chatEnded || messagesUsed >= MAX_MESSAGES}
              className={`p-2 sm:p-3 rounded-full shadow-lg transition-colors ${
                chatEnded || messagesUsed >= MAX_MESSAGES
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700'
              }`}
            >
              <Send className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ConsultChat;
