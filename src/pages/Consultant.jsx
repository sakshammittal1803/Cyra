import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Star, Phone, MessageCircle, Clock, Award, Users } from 'lucide-react';
import { db } from '../config/firebase';
import { collection, getDocs, query, where, addDoc, serverTimestamp } from 'firebase/firestore';

const Consultant = () => {
  const navigate = useNavigate();
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessages, setSelectedMessages] = useState(10); // Changed from selectedDuration

  // Chat pricing based on message tokens
  const chatPricing = {
    5: 100,   // 5 messages (50 tokens)
    10: 200,  // 10 messages (100 tokens)
    15: 300,  // 15 messages (150 tokens)
    20: 400,  // 20 messages (200 tokens)
    25: 500   // 25 messages (250 tokens)
  };

  // Hardcoded doctors (fallback)
  const hardcodedDoctors = [
    {
      id: 1,
      name: 'Dr. Sarah Johnson',
      specialty: 'Gynecologist',
      experience: '15 years',
      rating: 4.9,
      reviews: 342,
      image: '👩‍⚕️',
      availability: 'Available Today',
      consultationFee: 500,
      languages: ['English', 'Hindi'],
      about: 'Specialized in women\'s health and reproductive medicine with extensive experience in menstrual health management.'
    },
    {
      id: 2,
      name: 'Dr. Priya Sharma',
      specialty: 'Endocrinologist',
      experience: '12 years',
      rating: 4.8,
      reviews: 289,
      image: '👩‍⚕️',
      availability: 'Available Tomorrow',
      consultationFee: 600,
      languages: ['English', 'Hindi', 'Marathi'],
      about: 'Expert in hormonal disorders and PCOS management. Focuses on holistic treatment approaches.'
    },
    {
      id: 3,
      name: 'Dr. Anjali Mehta',
      specialty: 'Obstetrician',
      experience: '18 years',
      rating: 4.9,
      reviews: 456,
      image: '👩‍⚕️',
      availability: 'Available Today',
      consultationFee: 700,
      languages: ['English', 'Hindi', 'Gujarati'],
      about: 'Comprehensive care for pregnancy and women\'s reproductive health with a patient-centered approach.'
    },
    {
      id: 4,
      name: 'Dr. Kavita Reddy',
      specialty: 'Gynecologist',
      experience: '10 years',
      rating: 4.7,
      reviews: 198,
      image: '👩‍⚕️',
      availability: 'Available Today',
      consultationFee: 450,
      languages: ['English', 'Hindi', 'Telugu'],
      about: 'Specializes in menstrual disorders, fertility issues, and preventive women\'s healthcare.'
    }
  ];

  // Fetch doctors from Firebase
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const q = query(collection(db, 'doctors'), where('status', '==', 'active'));
        const querySnapshot = await getDocs(q);
        
        const firebaseDoctors = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        // Combine hardcoded doctors with Firebase doctors
        const allDoctors = [...hardcodedDoctors, ...firebaseDoctors];
        setDoctors(allDoctors);
      } catch (error) {
        console.error('Error fetching doctors:', error);
        // Use hardcoded doctors as fallback
        setDoctors(hardcodedDoctors);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  const handleBookConsultation = (doctor, type = 'call') => {
    if (type === 'chat') {
      // Show chat booking modal with time selection
      setSelectedDoctor({ ...doctor, consultationType: 'chat' });
    } else {
      // Show call booking modal
      setSelectedDoctor({ ...doctor, consultationType: 'call' });
    }
  };

  const handleConfirmBooking = async () => {
    const consultationType = selectedDoctor.consultationType;
    
    if (consultationType === 'chat') {
      // For chat, save booking to Firebase and navigate to chat page
      const bookingDetails = {
        doctor: {
          name: selectedDoctor.name,
          specialty: selectedDoctor.specialty,
          image: selectedDoctor.image,
          experience: selectedDoctor.experience,
          rating: selectedDoctor.rating
        },
        messages: selectedMessages,
        tokens: selectedMessages * 10, // 10 tokens per message
        fee: chatPricing[selectedMessages],
        bookingTime: new Date().toISOString(),
        patientName: 'Sarah Williams', // In real app, get from user context
        patientId: 'patient_123', // In real app, get from auth
        description: document.querySelector('textarea')?.value || 'General consultation',
        status: 'pending', // pending, active, completed
        chatStarted: false,
        chatTokens: selectedMessages * 10,
        messagesUsed: 0
      };
      
      try {
        // Save consultation to Firebase
        const docRef = await addDoc(collection(db, 'consultations'), bookingDetails);
        console.log('Consultation booked with ID:', docRef.id);
        
        // Add initial patient message
        await addDoc(collection(db, 'consultations', docRef.id, 'messages'), {
          text: bookingDetails.description,
          sender: 'patient',
          senderName: bookingDetails.patientName,
          timestamp: serverTimestamp(),
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        
        // Save booking to localStorage
        localStorage.setItem('active_chat_booking', JSON.stringify({
          ...bookingDetails,
          consultationId: docRef.id
        }));
        
        // Navigate to chat
        navigate('/consult-chat', { 
          state: { 
            doctor: selectedDoctor, 
            booking: { ...bookingDetails, consultationId: docRef.id }
          } 
        });
      } catch (error) {
        console.error('Error booking consultation:', error);
        alert('Failed to book consultation. Please try again.');
      }
    } else {
      // For call, just show confirmation
      alert(`Call consultation booked with ${selectedDoctor.name}! You will receive a confirmation shortly.`);
    }
    
    setSelectedDoctor(null);
    setSelectedMessages(10);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 pb-32">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 px-4 sm:px-6 py-4 shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
          <button
            onClick={() => navigate('/home')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-gray-900 truncate">Consult with Experts</h1>
            <p className="text-xs sm:text-sm text-gray-600">Connect with certified healthcare professionals</p>
          </div>
          <button
            onClick={() => navigate('/my-consultations')}
            className="flex items-center space-x-2 px-3 sm:px-4 py-2 bg-purple-50 text-purple-600 rounded-xl hover:bg-purple-100 transition-colors border border-purple-200 text-sm whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="font-medium">My Consultations</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Info Banner */}
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 text-white shadow-lg">
          <div className="flex flex-col sm:flex-row items-start sm:items-start space-y-3 sm:space-y-0 sm:space-x-4">
            <div className="bg-white/30 backdrop-blur-sm p-2 sm:p-3 rounded-full flex-shrink-0">
              <Users className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-base sm:text-lg font-semibold mb-2 text-white">Expert Healthcare at Your Fingertips</h3>
              <p className="text-xs sm:text-sm text-white">
                Book phone or chat consultations with experienced doctors specialized in women's health. 
                Get personalized advice for your menstrual health journey.
              </p>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
            <p className="mt-4 text-gray-600">Loading doctors...</p>
          </div>
        ) : (
          /* Doctors Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-4 sm:gap-6">
          {doctors.map((doctor) => (
            <div
              key={doctor.id}
              className="bg-white rounded-xl sm:rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
            >
              <div className="p-4 sm:p-6">
                {/* Doctor Header */}
                <div className="flex items-start space-x-3 sm:space-x-4 mb-3 sm:mb-4">
                  <div className="text-4xl sm:text-5xl flex-shrink-0">{doctor.image}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg sm:text-xl font-serif font-bold text-gray-900 truncate">{doctor.name}</h3>
                    <p className="text-purple-600 font-medium text-sm sm:text-base">{doctor.specialty}</p>
                    <div className="flex items-center flex-wrap gap-2 sm:gap-4 mt-2 text-xs sm:text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Award className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
                        <span className="text-gray-600">{doctor.experience}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="w-3 h-3 sm:w-4 sm:h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold text-gray-900">{doctor.rating}</span>
                        <span className="text-gray-400">({doctor.reviews})</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* About */}
                <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4 line-clamp-2">{doctor.about}</p>

                {/* Details */}
                <div className="space-y-1.5 sm:space-y-2 mb-3 sm:mb-4">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="text-gray-600">Languages:</span>
                    <span className="font-medium text-gray-900 text-right truncate ml-2">{doctor.languages.join(', ')}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="text-gray-600">Availability:</span>
                    <span className={`font-medium ${doctor.availability.includes('Today') ? 'text-green-600' : 'text-orange-600'}`}>
                      {doctor.availability}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="text-gray-600">Consultation Fee:</span>
                    <span className="font-bold text-gray-900">₹{doctor.consultationFee}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2 sm:space-x-3">
                  <button
                    onClick={() => handleBookConsultation(doctor, 'call')}
                    className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl font-semibold text-xs sm:text-sm hover:opacity-90 transition-all shadow-md flex items-center justify-center space-x-1.5 sm:space-x-2"
                  >
                    <Phone className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                    <span className="text-white">Call</span>
                  </button>
                  <button
                    onClick={() => handleBookConsultation(doctor, 'chat')}
                    className="flex-1 bg-white border-2 border-purple-500 text-purple-600 px-3 sm:px-4 py-2 sm:py-3 rounded-lg sm:rounded-xl font-semibold text-xs sm:text-sm hover:bg-purple-50 transition-all flex items-center justify-center space-x-1.5 sm:space-x-2"
                  >
                    <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4 text-purple-600" />
                    <span className="text-purple-600">Chat</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
          </div>
        )}
      </main>

      {/* Booking Modal */}
      {selectedDoctor && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={() => setSelectedDoctor(null)}
          ></div>
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
              <h2 className="text-2xl font-serif font-bold text-gray-900 mb-4">
                {selectedDoctor.consultationType === 'chat' ? 'Book Chat Consultation' : 'Book Call Consultation'}
              </h2>
              
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 mb-6 border border-purple-200">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="text-3xl">{selectedDoctor.image}</div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{selectedDoctor.name}</h3>
                    <p className="text-sm text-purple-600">{selectedDoctor.specialty}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 mb-6">
                {selectedDoctor.consultationType === 'chat' ? (
                  <>
                    {/* Chat Message Package Selection */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Message Package <span className="text-red-500">*</span>
                      </label>
                      <select 
                        value={selectedMessages}
                        onChange={(e) => setSelectedMessages(Number(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900"
                      >
                        <option value={5}>5 messages (50 tokens) - ₹{chatPricing[5]}</option>
                        <option value={10}>10 messages (100 tokens) - ₹{chatPricing[10]}</option>
                        <option value={15}>15 messages (150 tokens) - ₹{chatPricing[15]}</option>
                        <option value={20}>20 messages (200 tokens) - ₹{chatPricing[20]}</option>
                        <option value={25}>25 messages (250 tokens) - ₹{chatPricing[25]}</option>
                      </select>
                    </div>

                    {/* Consultation Fee */}
                    <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-700 font-medium">Consultation Fee:</span>
                        <span className="font-bold text-gray-900 text-xl">₹{chatPricing[selectedMessages]}</span>
                      </div>
                      <div className="space-y-1 text-xs text-gray-600">
                        <p>• You can send up to {selectedMessages} messages</p>
                        <p>• Each message limited to 80 words</p>
                        <p>• Total tokens: {selectedMessages * 10}</p>
                        <p>• Chat ends when messages are used up</p>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Call Consultation Fields */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Date & Time
                      </label>
                      <input
                        type="datetime-local"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900"
                      />
                    </div>

                    <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-700 font-medium">Consultation Fee:</span>
                        <span className="font-bold text-gray-900 text-xl">₹{selectedDoctor.consultationFee}</span>
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Brief Description (Optional)
                  </label>
                  <textarea
                    rows="3"
                    placeholder="Describe your concern..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none text-gray-900 placeholder-gray-400"
                  ></textarea>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setSelectedDoctor(null)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmBooking}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:opacity-90 transition-all shadow-md"
                >
                  {selectedDoctor.consultationType === 'chat' ? 'Pay & Start Chat' : 'Confirm Booking'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Consultant;
