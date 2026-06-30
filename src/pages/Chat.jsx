import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Bot, User, Sparkles, Volume2, VolumeX } from 'lucide-react';
import BottomNav from '../components/BottomNav';
import SecurityWarning from '../components/SecurityWarning';
import RemedyRecommendations from '../components/RemedyRecommendations';
import { useUser } from '../context/UserContext';
import { saveChatMessage, getUserChatHistory } from '../services/dataService';
import { getCyraAIResponse } from '../services/aiService';
import { getRemediesForSymptoms } from '../data/remedyData';
import { getCurrentCycleDay, getCurrentPhase } from '../utils/cycleCalculations';
import { 
  requestMicrophonePermission, 
  requestMicrophoneAndCameraPermission, 
  isMobileDevice 
} from '../utils/permissions';

const Chat = () => {
  const location = useLocation();
  const { user } = useUser();
  const [messages, setMessages] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isTyping, setIsTyping] = useState(false);

  // Get current cycle day and phase for background using user's cycle parameters
  const currentCycleDay = getCurrentCycleDay(user.lastPeriodStart, user.cycleLength);
  const currentPhase = getCurrentPhase(user.lastPeriodStart, user.cycleLength, user.periodLength);
  
  // Map phase to background gradients with moon pattern
  const phaseBackgrounds = {
    menstrual: {
      gradient: 'linear-gradient(135deg, #FFE5E5 0%, #FFD6D6 50%, #FFC7C7 100%)',
      moonColor: '#FFE5E5',
      accentColor: '#FFB8B8'
    },
    follicular: {
      gradient: 'linear-gradient(135deg, #E8F5E9 0%, #D5EDD8 50%, #C8E6C9 100%)',
      moonColor: '#E8F5E9',
      accentColor: '#A5D6A7'
    },
    ovulation: {
      gradient: 'linear-gradient(135deg, #FFF9E6 0%, #FFF3D6 50%, #FFEDC7 100%)',
      moonColor: '#FFF9E6',
      accentColor: '#FFE4A3'
    },
    luteal: {
      gradient: 'linear-gradient(135deg, #E0F2F1 0%, #D1EBE9 50%, #C2E4E1 100%)',
      moonColor: '#E0F2F1',
      accentColor: '#A7D8D3'
    }
  };
  
  const currentBackground = phaseBackgrounds[currentPhase.id] || phaseBackgrounds.follicular;

  // Load chat history from Firebase on component mount
  useEffect(() => {
    const loadChatHistory = async () => {
      if (user.uid && user.isLoggedIn) {
        try {
          const { messages: chatHistory, error } = await getUserChatHistory(user.uid);
          if (!error && chatHistory.length > 0) {
            // Convert Firebase messages to component format
            const formattedMessages = chatHistory.map(msg => ({
              id: msg.id,
              type: msg.isAI ? 'bot' : 'user',
              content: msg.message,
              timestamp: msg.createdAt ? new Date(msg.createdAt) : new Date(),
              messageType: msg.messageType || 'text'
            }));
            setMessages(formattedMessages);
          } else {
            // Set default welcome message if no history
            setMessages([{
              id: 'welcome',
              type: 'bot',
              content: `Hi ${user.name ? user.name : 'there'}! I'm CyraAI, your compassionate menstrual health companion. 💕\n\nI'm here to help you understand your cycle, navigate symptoms, and feel empowered about your reproductive health. Whether you have questions about hormonal changes, need cycle education, or want to understand what your body is experiencing - I'm here to support you.\n\nHow can I help you on your wellness journey today?`,
              timestamp: new Date()
            }]);
          }
        } catch (error) {
          console.error('Error loading chat history:', error);
          // Set default welcome message on error
          setMessages([{
            id: 'welcome',
            type: 'bot',
            content: `Hi ${user.name ? user.name : 'there'}! I'm CyraAI, your compassionate menstrual health companion. 💕\n\nI'm here to help you understand your cycle, navigate symptoms, and feel empowered about your reproductive health. Whether you have questions about hormonal changes, need cycle education, or want to understand what your body is experiencing - I'm here to support you.\n\nHow can I help you on your wellness journey today?`,
            timestamp: new Date()
          }]);
        }
      } else {
        // Set default welcome message if not logged in
        setMessages([{
          id: 'welcome',
          type: 'bot',
          content: "Hi there! I'm CyraAI, your compassionate menstrual health companion. 💕\n\nI'm here to help you understand your cycle, navigate symptoms, and feel empowered about your reproductive health. Whether you have questions about hormonal changes, need cycle education, or want to understand what your body is experiencing - I'm here to support you.\n\nHow can I help you on your wellness journey today?",
          timestamp: new Date()
        }]);
      }
      setIsLoadingHistory(false);
    };

    if (!user.isLoading) {
      loadChatHistory();
    }
  }, [user.uid, user.isLoggedIn, user.isLoading]);

  // Save message to Firebase
  const saveMessageToFirebase = async (message, isAI = false, messageType = 'text') => {
    if (user.uid && user.isLoggedIn) {
      try {
        console.log('💾 Saving message to Firebase:', {
          userId: user.uid,
          message: message.substring(0, 50) + '...',
          isAI,
          messageType
        });
        
        const result = await saveChatMessage(user.uid, message, isAI, messageType);
        
        if (result.error) {
          console.error('❌ Error saving message:', result.error);
        } else {
          console.log('✅ Message saved successfully with ID:', result.id);
        }
      } catch (error) {
        console.error('❌ Error saving message to Firebase:', error);
      }
    } else {
      console.log('⚠️ User not logged in, skipping Firebase save');
    }
  };
  const [speakingMessageId, setSpeakingMessageId] = useState(null);
  const messagesEndRef = useRef(null);

  // Parse remedy recommendations from AI response
  const parseRemedyRecommendations = (content) => {
    const remedyMatch = content.match(/\[REMEDY_RECOMMENDATIONS:([^\]]+)\]/);
    if (remedyMatch) {
      const keywords = remedyMatch[1];
      const cleanContent = content.replace(/\[REMEDY_RECOMMENDATIONS:[^\]]+\]/, '').trim();
      const remedies = getRemediesForSymptoms(keywords);
      return { content: cleanContent, remedies };
    }
    return { content, remedies: [] };
  };

  // Request permissions when chat page loads
  useEffect(() => {
    const requestPermissionsOnLoad = async () => {
      try {
        const isMobile = isMobileDevice();
        console.log('Chat page loaded, requesting permissions. Mobile:', isMobile);
        
        if (isMobile) {
          // Mobile: Request both microphone and camera permissions
          console.log('Requesting microphone and camera permissions for mobile...');
          const result = await requestMicrophoneAndCameraPermission();
          if (result.granted) {
            console.log('Mobile permissions granted');
            // Stop the stream immediately as we just needed permission
            if (result.stream) {
              result.stream.getTracks().forEach(track => track.stop());
            }
          } else {
            console.log('Mobile permissions denied:', result.message);
          }
        } else {
          // Desktop: Request microphone permission
          console.log('Requesting microphone permission for desktop...');
          const result = await requestMicrophonePermission();
          if (result.granted) {
            console.log('Desktop microphone permission granted');
          } else {
            console.log('Desktop microphone permission denied:', result.message);
          }
        }
      } catch (error) {
        console.error('Error requesting permissions on chat load:', error);
      }
    };

    // Request permissions after a short delay to ensure page is loaded
    const timer = setTimeout(requestPermissionsOnLoad, 1000);
    return () => clearTimeout(timer);
  }, []);

  const generateBotResponse = async (userInput) => {
    try {
      // Use the new Cyra AI service with user context
      const response = await getCyraAIResponse(userInput, user.uid);
      return response;
    } catch (error) {
      console.error('❌ Error generating AI response:', error);
      // Fallback to a supportive message
      return "I'm here to support you, but I'm having a moment of difficulty processing your message. Could you try rephrasing your question? I want to make sure I give you the best guidance possible. 💕";
    }
  };

  // Handle initial message from navigation
  useEffect(() => {
    if (location.state?.initialMessage && !isLoadingHistory) {
      const initialMessage = location.state.initialMessage;
      
      // Use setTimeout to avoid direct setState in effect
      setTimeout(async () => {
        // Add user message
        const userMessage = {
          id: new Date().getTime(),
          type: 'user',
          content: initialMessage,
          timestamp: new Date()
        };
        
        setMessages(prev => [...prev, userMessage]);
        
        // Scroll after adding message
        setTimeout(() => scrollToBottom(), 100);
        
        // Save user message to Firebase
        await saveMessageToFirebase(initialMessage, false, 'text');
        
        setIsTyping(true);

        // Generate AI response
        setTimeout(async () => {
          const botResponse = await generateBotResponse(initialMessage);
          const botMessage = {
            id: new Date().getTime() + 1,
            type: 'bot',
            content: botResponse,
            timestamp: new Date()
          };
          setMessages(prev => [...prev, botMessage]);
          
          // Save bot response to Firebase
          await saveMessageToFirebase(botResponse, true, 'text');
          
          setIsTyping(false);
          
          // Scroll after bot response
          setTimeout(() => scrollToBottom(), 100);
        }, 1500);
      }, 0);

      // Clear the state to prevent re-triggering
      window.history.replaceState({}, document.title);
    }
  }, [location.state, isLoadingHistory]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Scroll to bottom when messages change or typing status changes
  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleChatSubmit = async (message) => {
    const timestamp = new Date();
    const userMessage = {
      id: timestamp.getTime(),
      type: 'user',
      content: message,
      timestamp: timestamp
    };

    setMessages(prev => [...prev, userMessage]);
    
    // Immediate scroll after adding user message
    setTimeout(() => scrollToBottom(), 100);
    
    // Save user message to Firebase
    await saveMessageToFirebase(message, false, 'text');
    
    setIsTyping(true);

    // Check for debug commands
    if (message.toLowerCase() === '/debug' || message.toLowerCase() === '/test') {
      // Special debug command
      setTimeout(async () => {
        const { debugEnvironmentVariables } = await import('../services/aiService');
        const debugInfo = debugEnvironmentVariables();
        
        const debugResponse = `🔍 **Debug Information:**
        
**Environment Variables:**
- Endpoint: ${debugInfo.endpoint ? '✅ Configured' : '❌ Missing'}
- API Key: ${debugInfo.apiKey ? '✅ Available' : '❌ Missing'}

**Status:** ${debugInfo.endpoint && debugInfo.apiKey ? '🎉 Azure OpenAI should be working!' : '⚠️ Configuration issue detected'}

Try asking me a normal question to test the AI response!`;

        const botMessage = {
          id: new Date().getTime() + 1,
          type: 'bot',
          content: debugResponse,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, botMessage]);
        setIsTyping(false);
        
        // Scroll after bot response
        setTimeout(() => scrollToBottom(), 100);
      }, 1000);
      return;
    }

    // Normal AI response
    setTimeout(async () => {
      const botResponse = await generateBotResponse(message);
      const botTimestamp = new Date();
      const botMessage = {
        id: botTimestamp.getTime() + 1,
        type: 'bot',
        content: botResponse,
        timestamp: botTimestamp
      };
      setMessages(prev => [...prev, botMessage]);
      
      // Save bot response to Firebase
      await saveMessageToFirebase(botResponse, true, 'text');
      
      setIsTyping(false);
      
      // Scroll after bot response
      setTimeout(() => scrollToBottom(), 100);
    }, 1500);
  };

  const handleFileUpload = async (file) => {
    const timestamp = new Date();
    const fileMessage = {
      id: timestamp.getTime(),
      type: 'user',
      content: `📎 Uploaded file: ${file.name}`,
      timestamp: timestamp,
      file: file
    };

    setMessages(prev => [...prev, fileMessage]);
    
    // Scroll after adding file message
    setTimeout(() => scrollToBottom(), 100);
    
    // Save file upload message to Firebase
    await saveMessageToFirebase(`📎 Uploaded file: ${file.name}`, false, 'file');
    
    setIsTyping(true);

    // Simulate AI response to file
    setTimeout(async () => {
      const botResponse = `I can see you've uploaded "${file.name}". While I can't process files directly in this demo, in a full implementation I could analyze images of symptoms, read documents about your health concerns, or help interpret medical reports. How can I help you with this file?`;
      const botTimestamp = new Date();
      const botMessage = {
        id: botTimestamp.getTime() + 1,
        type: 'bot',
        content: botResponse,
        timestamp: botTimestamp
      };
      setMessages(prev => [...prev, botMessage]);
      
      // Save bot response to Firebase
      await saveMessageToFirebase(botResponse, true, 'text');
      
      setIsTyping(false);
      
      // Scroll after bot response
      setTimeout(() => scrollToBottom(), 100);
    }, 2000);
  };

  const handleTextToSpeech = (messageId, text) => {
    if (speakingMessageId === messageId) {
      // Stop speaking
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
    } else {
      // Start speaking
      window.speechSynthesis.cancel(); // Stop any current speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      
      utterance.onstart = () => {
        setSpeakingMessageId(messageId);
      };
      
      utterance.onend = () => {
        setSpeakingMessageId(null);
      };
      
      utterance.onerror = () => {
        setSpeakingMessageId(null);
      };
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div 
      className="flex flex-col h-screen relative overflow-hidden"
      style={{ 
        background: currentBackground.gradient
      }}
    >
      {/* Decorative moon and patterns */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Large moon in center */}
        <div 
          className="absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full opacity-30"
          style={{
            background: `radial-gradient(circle, ${currentBackground.moonColor} 0%, transparent 70%)`,
            boxShadow: `0 0 100px 50px ${currentBackground.moonColor}`
          }}
        >
          {/* Moon craters */}
          <div className="absolute top-1/4 left-1/3 w-8 h-8 rounded-full bg-white/20"></div>
          <div className="absolute top-1/2 right-1/3 w-6 h-6 rounded-full bg-white/15"></div>
          <div className="absolute bottom-1/3 left-1/2 w-4 h-4 rounded-full bg-white/10"></div>
        </div>
        
        {/* Flowing decorative lines */}
        <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
          <path 
            d="M-50 200 Q 200 150, 400 200 T 800 200 T 1200 200" 
            stroke={currentBackground.accentColor} 
            strokeWidth="2" 
            fill="none"
          />
          <path 
            d="M-50 350 Q 250 300, 500 350 T 900 350 T 1200 350" 
            stroke={currentBackground.accentColor} 
            strokeWidth="2" 
            fill="none"
          />
          <path 
            d="M-50 500 Q 300 450, 600 500 T 1000 500 T 1200 500" 
            stroke={currentBackground.accentColor} 
            strokeWidth="2" 
            fill="none"
          />
        </svg>
      </div>
      
      {/* Semi-transparent overlay for better readability */}
      <div className="absolute inset-0 bg-white/30 backdrop-blur-[1px]"></div>
      
      {/* Content */}
      <div className="relative z-10 flex flex-col h-screen">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-md border-b border-cyra-muted/10 px-6 py-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyra-ovulation to-cyra-luteal rounded-full flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-serif font-semibold text-cyra-text">CyraAI</h1>
                <p className="text-xs text-cyra-muted">Your personal cycle companion • {currentPhase.name} Phase</p>
              </div>
            </div>
            
            {/* Permission Request Button - Hidden on mobile and for male users */}
            {!isMobileDevice() && user.gender !== 'male' && (
              <button
                onClick={async () => {
                  await requestMicrophonePermission();
                }}
                className={`text-xs ${currentPhase.bgClass} bg-opacity-10 ${currentPhase.textClass} px-3 py-1.5 rounded-full hover:bg-opacity-20 transition-colors`}
              >
                Enable Voice
              </button>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 pb-28 md:pb-32">
          {/* Security Warning */}
          <SecurityWarning />
        
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex items-start space-x-3 max-w-[80%] ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                message.type === 'user' 
                  ? currentPhase.bgClass
                  : 'bg-gradient-to-br from-cyra-ovulation to-cyra-luteal'
              }`}>
                {message.type === 'user' ? (
                  <User className="w-4 h-4 text-white" />
                ) : (
                  <Bot className="w-4 h-4 text-white" />
                )}
              </div>

              {/* Message bubble */}
              <div className={`rounded-2xl px-4 py-3 ${
                message.type === 'user'
                  ? `${currentPhase.bgClass} text-white rounded-br-md shadow-md`
                  : 'bg-white/90 backdrop-blur-sm border border-cyra-muted/10 text-cyra-text rounded-bl-md shadow-md'
              }`}>
                <p className="text-sm leading-relaxed">{
                  message.type === 'bot' 
                    ? parseRemedyRecommendations(message.content).content 
                    : message.content
                }</p>
                <div className="flex items-center justify-between mt-2">
                  <p className={`text-xs ${
                    message.type === 'user' ? 'text-white/70' : 'text-cyra-muted'
                  }`}>
                    {formatTime(message.timestamp)}
                  </p>
                  
                  {/* Text-to-Speech button for bot messages */}
                  {message.type === 'bot' && (
                    <button
                      onClick={() => handleTextToSpeech(message.id, message.content)}
                      className={`p-1 rounded-full transition-colors ${
                        speakingMessageId === message.id
                          ? `${currentPhase.bgClass} text-white`
                          : 'text-cyra-muted hover:text-cyra-text hover:bg-cyra-muted/10'
                      }`}
                    >
                      {speakingMessageId === message.id ? (
                        <VolumeX className="w-3 h-3" />
                      ) : (
                        <Volume2 className="w-3 h-3" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Remedy recommendations for bot messages */}
              {message.type === 'bot' && (() => {
                const { remedies } = parseRemedyRecommendations(message.content);
                return remedies.length > 0 ? (
                  <div className="mt-3 max-w-full">
                    <RemedyRecommendations 
                      remedies={remedies} 
                      title="Recommended for you" 
                    />
                  </div>
                ) : null;
              })()}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="flex items-start space-x-3 max-w-[80%]">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyra-ovulation to-cyra-luteal flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-white/90 backdrop-blur-sm border border-cyra-muted/10 rounded-2xl rounded-bl-md px-4 py-3 shadow-md">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-cyra-muted rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-cyra-muted rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-cyra-muted rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Custom BottomNav with chat input */}
      <BottomNav onChatSubmit={handleChatSubmit} onFileUpload={handleFileUpload} />
      </div>
    </div>
  );
};

export default Chat;