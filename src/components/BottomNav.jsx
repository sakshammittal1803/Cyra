import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, CalendarDays, Droplet, HeartHandshake, Utensils, MessageCircle, Send, ArrowLeft, Mic, Paperclip } from 'lucide-react';
import { 
  requestMicrophonePermission, 
  requestMicrophoneAndCameraPermission, 
  isMobileDevice 
} from '../utils/permissions';

const BottomNav = ({ onChatSubmit, onFileUpload }) => {
  const location = useLocation();
  const [chatMessage, setChatMessage] = useState('');
  const [showNavbar, setShowNavbar] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const isOnChatPage = location.pathname === '/chat';

  // Reset showNavbar when leaving chat page
  useEffect(() => {
    if (!isOnChatPage) {
      setShowNavbar(false);
    }
  }, [isOnChatPage]);

  const navItems = [
    { name: 'Home', path: '/home', icon: Home },
    { name: 'Calendar', path: '/calendar', icon: CalendarDays },
    { name: 'Remedies', path: '/remedies', icon: Droplet },
    { name: 'Partner', path: '/partner', icon: HeartHandshake },
    { name: 'CyraAI', path: '/chat', icon: MessageCircle },
    { name: 'Menu', path: '/menu', icon: Utensils }
  ];

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (chatMessage.trim() && onChatSubmit) {
      onChatSubmit(chatMessage.trim());
      setChatMessage('');
    }
  };

  const toggleNavbar = () => {
    setShowNavbar(!showNavbar);
  };

  const handleVoiceInput = async () => {
    try {
      console.log('🎤 Voice input button clicked');
      
      // Check if speech recognition is supported
      if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
        alert('Speech recognition is not supported in your browser. Please try Chrome, Edge, or Safari.');
        return;
      }
      
      setIsListening(true);
      
      // Request appropriate permissions based on device type
      const isMobile = isMobileDevice();
      let permissionResult;
      
      if (isMobile) {
        // Mobile: Request both microphone and camera permissions
        console.log('📱 Mobile device detected - requesting microphone and camera permissions');
        permissionResult = await requestMicrophoneAndCameraPermission();
        
        if (!permissionResult.granted) {
          setIsListening(false);
          alert('Microphone permission is required for voice input. Please enable it in your browser settings.');
          console.log('❌ Mobile permissions not granted:', permissionResult);
          return;
        }
        
        console.log('✅ Mobile permissions granted');
        
        // Stop the camera stream since we only needed permission
        if (permissionResult.stream) {
          permissionResult.stream.getTracks().forEach(track => track.stop());
        }
      } else {
        // Desktop/Laptop: Request only microphone permission
        console.log('💻 Desktop device detected - requesting microphone permission');
        permissionResult = await requestMicrophonePermission();
        
        if (!permissionResult.granted) {
          setIsListening(false);
          alert('Microphone permission is required for voice input. Please enable it in your browser settings.');
          console.log('❌ Desktop microphone permission not granted:', permissionResult);
          return;
        }
        
        console.log('✅ Desktop microphone permission granted');
      }
      
      // Now proceed with speech recognition
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        console.log('🎙️ Speech recognition started - speak now!');
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        console.log('✅ Transcript received:', transcript);
        setChatMessage(transcript);
        setIsListening(false);
      };

      recognition.onerror = (event) => {
        console.error('❌ Speech recognition error:', event.error);
        setIsListening(false);
        
        // Provide user-friendly error messages
        let errorMessage = 'Voice input failed. ';
        switch(event.error) {
          case 'no-speech':
            errorMessage += 'No speech was detected. Please try again.';
            break;
          case 'audio-capture':
            errorMessage += 'No microphone was found or microphone access was denied.';
            break;
          case 'not-allowed':
            errorMessage += 'Microphone permission was denied. Please enable it in your browser settings.';
            break;
          case 'network':
            errorMessage += 'Network error occurred. Please check your internet connection.';
            break;
          default:
            errorMessage += `Error: ${event.error}`;
        }
        alert(errorMessage);
      };

      recognition.onend = () => {
        console.log('🛑 Speech recognition ended');
        setIsListening(false);
      };

      console.log('🚀 Starting speech recognition...');
      recognition.start();
    } catch (error) {
      console.error('❌ Voice input error:', error);
      setIsListening(false);
      alert('Failed to start voice input: ' + error.message);
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && onFileUpload) {
      onFileUpload(file);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 w-full z-50 md:bottom-8 md:flex md:justify-center md:pointer-events-none">
      <nav className="bg-cyra-card/95 dark:bg-slate-800/95 backdrop-blur border-t border-cyra-muted/20 dark:border-slate-700 pb-safe md:pointer-events-auto md:border md:border-cyra-muted/10 dark:md:border-slate-700 md:rounded-full md:shadow-2xl md:px-6 md:pb-0 w-full md:w-auto overflow-hidden relative">
        
        {/* Regular Navigation */}
        <div className={`flex justify-around items-center h-16 sm:h-20 px-2 md:h-16 md:space-x-8 
          ${isOnChatPage && !showNavbar ? 'transition-all duration-700 ease-out -translate-x-full opacity-0' : 'translate-x-0 opacity-100'}
          ${isOnChatPage && showNavbar ? 'transition-all duration-700 ease-out' : ''}
        `}>
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => setShowNavbar(false)}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center w-14 md:w-16 h-full space-y-1.5 transition-all duration-300 ${
                  isActive ? 'text-cyra-text dark:text-slate-100 scale-110' : 'text-cyra-muted dark:text-slate-400 hover:text-cyra-text/70 dark:hover:text-slate-300'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className="w-5 h-5 sm:w-6 sm:h-6 md:w-5 md:h-5" strokeWidth={isActive ? 2.5 : 2} />
                  <span className="text-[10px] md:text-[11px] font-semibold tracking-wide">
                    {item.name}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Chat Input Mode */}
        {isOnChatPage && (
          <div className={`absolute inset-0 flex items-center px-4 transition-all duration-700 ease-out ${
            showNavbar ? 'translate-x-full opacity-0' : 'translate-x-0 opacity-100'
          }`}>
            <form onSubmit={handleChatSubmit} className="flex items-center w-full space-x-3">
              {/* Toggle Navbar Arrow */}
              <button
                type="button"
                onClick={toggleNavbar}
                className="flex items-center justify-center w-10 h-10 text-cyra-muted dark:text-slate-400 hover:text-cyra-text dark:hover:text-slate-200 transition-colors rounded-full hover:bg-cyra-muted/10 dark:hover:bg-slate-700"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              {/* Chat Input */}
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder="Ask CyraAI anything..."
                  className="w-full px-4 py-2.5 pr-20 bg-cyra-bg dark:bg-slate-700 border border-cyra-muted/20 dark:border-slate-600 rounded-2xl text-slate-900 dark:text-slate-100 placeholder:text-cyra-muted dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyra-ovulation/50 focus:border-cyra-ovulation transition-colors text-sm"
                  autoFocus
                />
                
                {/* Voice Input Button */}
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  disabled={isListening}
                  className={`absolute right-12 top-1/2 transform -translate-y-1/2 p-1.5 rounded-full transition-all ${
                    isListening 
                      ? 'bg-red-500 text-white animate-pulse scale-110' 
                      : 'text-cyra-muted dark:text-slate-400 hover:text-cyra-ovulation hover:bg-cyra-ovulation/10 dark:hover:bg-slate-600 hover:scale-110'
                  }`}
                  title={isListening ? 'Listening... Speak now!' : 'Click to speak'}
                >
                  <Mic className="w-4 h-4" />
                </button>

                {/* File Upload Button */}
                <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                  <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    onChange={handleFileUpload}
                    accept="image/*,audio/*,.pdf,.doc,.docx,.txt"
                  />
                  <label
                    htmlFor="file-upload"
                    className="p-1.5 rounded-full text-cyra-muted dark:text-slate-400 hover:text-cyra-text dark:hover:text-slate-200 hover:bg-cyra-muted/10 dark:hover:bg-slate-600 transition-colors cursor-pointer inline-flex"
                  >
                    <Paperclip className="w-4 h-4" />
                  </label>
                </div>
              </div>

              {/* Send Button */}
              <button
                type="submit"
                disabled={!chatMessage.trim()}
                className="flex items-center justify-center w-10 h-10 bg-cyra-ovulation text-white rounded-2xl hover:bg-cyra-ovulation/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </nav>
    </div>
  );
};

export default BottomNav;
