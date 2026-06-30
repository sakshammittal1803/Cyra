import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentCycleDay, getCurrentPhase, getCycleDayForDate, getPhaseByDay, getLunarPhase, calculatePhaseRanges } from '../utils/cycleCalculations';
import { X, Plus, Moon, Sun, ChevronDown, Calendar as CalendarIcon } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { getUserSymptomLogs, getSymptomsByDate } from '../services/dataService';
import PeriodDatePicker from '../components/PeriodDatePicker';
import ProfileMenu from '../components/ProfileMenu';

const MoonDefs = () => (
  <svg width="0" height="0" className="absolute pointer-events-none">
    <defs>
      <radialGradient id="moonTexture" cx="40%" cy="40%" r="60%">
        <stop offset="0%" stopColor="#f5ede4" />
        <stop offset="60%" stopColor="#dfd5c9" />
        <stop offset="100%" stopColor="#bbaea0" />
      </radialGradient>
    </defs>
  </svg>
);

const MoonPhaseIcon = ({ phaseName, className = "" }) => {
  const darkColor = "#1a1a1a";
  const lightColor = "#ffffff";
  const borderColor = "#d1d5db";

  // Determine phase type
  const phase = phaseName.toLowerCase();
  
  // New Moon - completely dark
  if (phase.includes('new moon')) {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        <circle cx="50" cy="50" r="45" fill={darkColor} stroke={borderColor} strokeWidth="1"/>
      </svg>
    );
  }
  
  // Full Moon - completely light
  if (phase.includes('full moon')) {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        <circle cx="50" cy="50" r="45" fill={lightColor} stroke={borderColor} strokeWidth="1"/>
      </svg>
    );
  }
  
  // First Quarter - right half light
  if (phase.includes('first quarter')) {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        <circle cx="50" cy="50" r="45" fill={darkColor} stroke={borderColor} strokeWidth="1"/>
        <path d="M 50 5 L 50 95 A 45 45 0 0 0 50 5 Z" fill={lightColor} />
      </svg>
    );
  }
  
  // Last Quarter - left half light
  if (phase.includes('last quarter')) {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        <circle cx="50" cy="50" r="45" fill={darkColor} stroke={borderColor} strokeWidth="1"/>
        <path d="M 50 5 L 50 95 A 45 45 0 0 1 50 5 Z" fill={lightColor} />
      </svg>
    );
  }
  
  // Waxing Crescent - thin crescent on right
  if (phase.includes('waxing crescent')) {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        <circle cx="50" cy="50" r="45" fill={darkColor} stroke={borderColor} strokeWidth="1"/>
        <path d="M 50 5 A 45 45 0 0 1 50 95 A 35 45 0 0 0 50 5 Z" fill={lightColor} />
      </svg>
    );
  }
  
  // Waxing Gibbous - mostly light, small dark on left
  if (phase.includes('waxing gibbous')) {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        <circle cx="50" cy="50" r="45" fill={lightColor} stroke={borderColor} strokeWidth="1"/>
        <path d="M 50 5 A 45 45 0 0 0 50 95 A 35 45 0 0 1 50 5 Z" fill={darkColor} />
      </svg>
    );
  }
  
  // Waning Gibbous - mostly light, small dark on right
  if (phase.includes('waning gibbous')) {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        <circle cx="50" cy="50" r="45" fill={lightColor} stroke={borderColor} strokeWidth="1"/>
        <path d="M 50 5 A 45 45 0 0 1 50 95 A 35 45 0 0 0 50 5 Z" fill={darkColor} />
      </svg>
    );
  }
  
  // Waning Crescent - thin crescent on left
  if (phase.includes('waning crescent')) {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        <circle cx="50" cy="50" r="45" fill={darkColor} stroke={borderColor} strokeWidth="1"/>
        <path d="M 50 5 A 45 45 0 0 0 50 95 A 35 45 0 0 1 50 5 Z" fill={lightColor} />
      </svg>
    );
  }
  
  // Default - half moon
  return (
    <svg viewBox="0 0 100 100" className={className}>
      <circle cx="50" cy="50" r="45" fill={darkColor} stroke={borderColor} strokeWidth="1"/>
      <path d="M 50 5 L 50 95 A 45 45 0 0 0 50 5 Z" fill={lightColor} />
    </svg>
  );
};

const Calendar = () => {
  const navigate = useNavigate();
  const { user, updateCycleData } = useUser();
  const [selectedDay, setSelectedDay] = useState(null);
  const [showLunar, setShowLunar] = useState(false); // Default to normal mode to show phase colors
  const [symptomDates, setSymptomDates] = useState(new Set());
  const [selectedDaySymptoms, setSelectedDaySymptoms] = useState(null);
  const [loadingSymptoms, setLoadingSymptoms] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // State for current viewing month/year
  const today = new Date();
  const [viewingMonth, setViewingMonth] = useState(today.getMonth());
  const [viewingYear, setViewingYear] = useState(today.getFullYear());
  
  // Get current date and calculate current cycle day
  const [currentCycleDay, setCurrentCycleDay] = useState(getCurrentCycleDay(user.lastPeriodStart, user.cycleLength));
  
  // Update cycle day when period date changes
  useEffect(() => {
    const newCycleDay = getCurrentCycleDay(user.lastPeriodStart, user.cycleLength);
    setCurrentCycleDay(newCycleDay);
    console.log('📅 Period date changed, new cycle day:', newCycleDay);
  }, [user.lastPeriodStart, user.cycleLength]);
  
  // Get current month and year from state
  const currentMonth = viewingMonth;
  const currentYear = viewingYear;
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                      'July', 'August', 'September', 'October', 'November', 'December'];
  
  // Calculate first day of month and number of days
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
  const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  const startingDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sunday, 1 = Monday, etc.
  const startOffset = startingDayOfWeek === 0 ? 6 : startingDayOfWeek - 1; // Convert to Monday = 0

  // Functions to navigate months
  const goToPreviousMonth = () => {
    if (currentMonth === 0) {
      setViewingMonth(11);
      setViewingYear(currentYear - 1);
    } else {
      setViewingMonth(currentMonth - 1);
    }
  };

  const goToNextMonth = () => {
    if (currentMonth === 11) {
      setViewingMonth(0);
      setViewingYear(currentYear + 1);
    } else {
      setViewingMonth(currentMonth + 1);
    }
  };

  const goToCurrentMonth = () => {
    setViewingMonth(today.getMonth());
    setViewingYear(today.getFullYear());
  };

  // Load symptom dates for the current month
  useEffect(() => {
    const loadSymptomDates = async () => {
      if (!user.uid) {
        console.log('⚠️ No user ID, skipping symptom dates load');
        return;
      }
      
      console.log('🔍 Loading symptom dates for user:', user.uid);
      
      try {
        const { logs } = await getUserSymptomLogs(user.uid, 100);
        console.log('📊 Loaded symptom logs:', logs);
        const dates = new Set(logs.map(log => log.date));
        console.log('📅 Symptom dates:', Array.from(dates));
        setSymptomDates(dates);
      } catch (error) {
        console.error('❌ Error loading symptom dates:', error);
      }
    };

    loadSymptomDates();
  }, [user.uid]);

  const handleSavePeriodDate = async (date) => {
    await updateCycleData({ lastPeriodStart: date });
    setShowDatePicker(false);
    // Force refresh of symptom dates and calendar display
    setSymptomDates(new Set());
    if (user.uid) {
      const { logs } = await getUserSymptomLogs(user.uid, 100);
      const dates = new Set(logs.map(log => log.date));
      setSymptomDates(dates);
    }
  };

  // Generating calendar days for current month
  const days = Array.from({ length: daysInMonth }).map((_, i) => {
    const dayNum = i + 1;
    const date = new Date(currentYear, currentMonth, dayNum);
    const dateString = date.toISOString().split('T')[0];
    
    // Calculate cycle day for this date using user's cycle length
    const cycleDay = getCycleDayForDate(date, user.lastPeriodStart, user.cycleLength);
    
    // Get phase using user's cycle parameters
    const phase = cycleDay ? getPhaseByDay(cycleDay, user.cycleLength, user.periodLength) : null;
    const isCurrent = date.toDateString() === today.toDateString();
    const lunar = getLunarPhase(date);
    const hasSymptoms = symptomDates.has(dateString);

    return { dayNum, cycleDay, phase, isCurrent, lunar, date, hasSymptoms, dateString };
  });

  const weekDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  // Phase-specific background gradients
  const phaseBackgrounds = {
    menstrual: 'from-red-50 via-pink-50 to-rose-50',
    follicular: 'from-green-50 via-emerald-50 to-teal-50',
    ovulation: 'from-yellow-50 via-orange-50 to-amber-50',
    luteal: 'from-purple-50 via-violet-50 to-indigo-50'
  };

  // Get current user's phase for background
  const userCurrentPhase = getCurrentPhase(user.lastPeriodStart, user.cycleLength, user.periodLength);

  const handleLogSymptoms = (day) => {
    // Navigate to LogSymptoms with the selected date
    const dateString = day.date.toISOString().split('T')[0];
    navigate('/log-symptoms', { state: { selectedDate: dateString, cycleDay: day.cycleDay } });
  };

  // Load symptoms for selected day
  useEffect(() => {
    const loadDaySymptoms = async () => {
      if (!selectedDay || !user.uid) return;
      
      setLoadingSymptoms(true);
      const dateString = selectedDay.date.toISOString().split('T')[0];
      
      try {
        const { symptoms } = await getSymptomsByDate(user.uid, dateString);
        setSelectedDaySymptoms(symptoms);
      } catch (error) {
        console.error('Error loading day symptoms:', error);
      } finally {
        setLoadingSymptoms(false);
      }
    };

    loadDaySymptoms();
  }, [selectedDay, user.uid]);

  return (
    <div className={`min-h-screen px-6 py-8 pb-32 md:pb-12 max-w-2xl mx-auto bg-gradient-to-br ${phaseBackgrounds[userCurrentPhase.id]} transition-all duration-700`}>
      <header className="mb-6 flex flex-col pt-2">
        <div className="flex justify-between items-center w-full mb-2">
           <h1 className="text-3xl font-serif font-bold text-cyra-text">Cycle Map</h1>
           <div className="flex items-center space-x-2">
             <button
               onClick={() => setShowDatePicker(true)}
               className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-colors ${userCurrentPhase.bgClass}/10 ${userCurrentPhase.textClass} hover:${userCurrentPhase.bgClass}/20`}
               title="Set period date"
             >
               <CalendarIcon size={12} />
               <span>Set Date</span>
             </button>
             <button
               onClick={() => setShowLunar(!showLunar)}
               className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-colors ${showLunar ? 'bg-cyra-text text-white' : 'bg-cyra-muted/20 text-cyra-muted'}`}
             >
               {showLunar ? <Moon size={12} fill="currentColor" /> : <Sun size={12} />}
               <span>{showLunar ? 'Lunar Mode' : 'Normal'}</span>
             </button>
             <ProfileMenu />
           </div>
        </div>
        <div className="flex space-x-3 mt-4 overflow-x-auto hide-scrollbar pb-2">
          {/* Legend with dynamic day ranges based on user's cycle */}
          {(() => {
            const phases = calculatePhaseRanges(user.cycleLength, user.periodLength);
            return (
              <>
                <div className="flex items-center space-x-1 px-3 py-1.5 rounded-full bg-white/50">
                  <div className="w-2 h-2 rounded-full bg-cyra-menstrual"></div>
                  <span className="text-[10px] uppercase tracking-wider text-cyra-muted font-medium">
                    Menstrual ({phases.MENSTRUAL.startDay}-{phases.MENSTRUAL.endDay})
                  </span>
                </div>
                <div className="flex items-center space-x-1 px-3 py-1.5 rounded-full bg-white/50">
                  <div className="w-2 h-2 rounded-full bg-cyra-follicular"></div>
                  <span className="text-[10px] uppercase tracking-wider text-cyra-muted font-medium">
                    Follicular ({phases.FOLLICULAR.startDay}-{phases.FOLLICULAR.endDay})
                  </span>
                </div>
                <div className="flex items-center space-x-1 px-3 py-1.5 rounded-full bg-white/50">
                  <div className="w-2 h-2 rounded-full bg-cyra-ovulation"></div>
                  <span className="text-[10px] uppercase tracking-wider text-cyra-muted font-medium">
                    Ovulation ({phases.OVULATION.startDay}-{phases.OVULATION.endDay})
                  </span>
                </div>
                <div className="flex items-center space-x-1 px-3 py-1.5 rounded-full bg-white/50">
                  <div className="w-2 h-2 rounded-full bg-cyra-luteal"></div>
                  <span className="text-[10px] uppercase tracking-wider text-cyra-muted font-medium">
                    Luteal ({phases.LUTEAL.startDay}-{phases.LUTEAL.endDay})
                  </span>
                </div>
              </>
            );
          })()}
        </div>
      </header>

      <div className="bg-cyra-card rounded-3xl p-6 shadow-sm border border-cyra-muted/10 transition-all duration-300">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={goToPreviousMonth}
            className="p-2 hover:bg-cyra-muted/10 rounded-full transition-colors"
            aria-label="Previous month"
          >
            <svg className="w-5 h-5 text-cyra-text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <div className="flex flex-col items-center">
            <h2 className="text-xl font-serif text-center">{monthNames[currentMonth]} {currentYear}</h2>
            {(viewingMonth !== today.getMonth() || viewingYear !== today.getFullYear()) && (
              <button
                onClick={goToCurrentMonth}
                className="text-xs text-cyra-muted hover:text-cyra-text mt-1 transition-colors"
              >
                Go to current month
              </button>
            )}
          </div>
          
          <button
            onClick={goToNextMonth}
            className="p-2 hover:bg-cyra-muted/10 rounded-full transition-colors"
            aria-label="Next month"
          >
            <svg className="w-5 h-5 text-cyra-text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-7 gap-y-4 mb-2">
          {weekDays.map((d, i) => (
            <div key={i} className="text-center text-xs font-medium text-cyra-muted">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-2 gap-x-2">
          {/* Empty slots for start of month */}
          {Array.from({ length: startOffset }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square"></div>
          ))}

          {days.map((day) => (
            <div
              key={day.dayNum}
              onClick={() => setSelectedDay(day)}
              className={`relative flex flex-col items-center justify-center aspect-square rounded-full cursor-pointer transition-all duration-200 hover:scale-105 overflow-visible
                ${showLunar 
                  ? 'bg-transparent' 
                  : day.isCurrent
                  ? `${day.phase ? day.phase.bgClass : 'bg-cyra-text'} shadow-lg scale-110`
                  : `bg-white/80 ${day.phase ? day.phase.ringClass + ' ring-2' : 'ring-2 ring-cyra-muted/20'}`
                }
              `}
            >
              {showLunar && day.lunar ? (
                <div className="w-full h-full flex items-center justify-center">
                  <MoonPhaseIcon phaseName={day.lunar.name} className="w-full h-full" />
                </div>
              ) : (
                <span className={`relative z-10 text-sm md:text-base font-medium ${day.isCurrent ? 'text-white' : day.phase ? day.phase.textClass : 'text-cyra-text'}`}>
                  {day.dayNum}
                </span>
              )}
              {/* Symptom indicator dot */}
              {day.hasSymptoms && !showLunar && (
                <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-blue-500 z-20 ring-1 ring-white"></div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Detail Bottom Sheet */}
      <div className={`fixed inset-x-0 bottom-0 z-[60] transform transition-transform duration-300 ease-out bg-cyra-card rounded-t-[2rem] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] border-t border-cyra-muted/20 pb-safe max-h-[80vh] overflow-y-auto ${selectedDay ? 'translate-y-0' : 'translate-y-full'}`}>
        {selectedDay && (
          <div className="p-8 pb-32">
            <button onClick={() => setSelectedDay(null)} className="absolute top-6 right-6 p-2 bg-cyra-bg rounded-full text-cyra-text hover:bg-cyra-muted/20">
              <X size={18} />
            </button>
            <div className={`px-3 py-1 inline-block rounded-full text-xs font-semibold uppercase tracking-widest text-white mb-4 ${selectedDay.phase?.bgClass || 'bg-cyra-muted'}`}>
              {selectedDay.phase?.name || 'Unknown'} Phase
            </div>
            <h3 className="text-2xl font-serif text-cyra-text mb-1">
              {monthNames[selectedDay.date.getMonth()]} {selectedDay.dayNum}, {selectedDay.date.getFullYear()}
            </h3>
            <p className="text-sm font-medium text-cyra-muted mb-6 flex items-center">
              {selectedDay.cycleDay ? `Cycle Day ${selectedDay.cycleDay}` : 'Cycle day not available'} 
              <span className="mx-2">•</span> {selectedDay.lunar?.icon} {selectedDay.lunar?.name}
            </p>

            <button
              onClick={() => handleLogSymptoms(selectedDay)}
              className="w-full flex items-center justify-center space-x-2 bg-cyra-bg border border-cyra-border py-4 rounded-xl text-cyra-text font-medium hover:bg-cyra-text hover:text-white transition-colors mb-6"
            >
              {user.gender === 'male' ? <ChevronDown size={18} /> : <Plus size={18} />}
              <span>{selectedDay.hasSymptoms ? (user.gender === 'male' ? 'View symptoms for this day' : 'Edit symptoms for this day') : (user.gender === 'male' ? 'View symptoms for this day' : 'Log symptoms for this day')}</span>
            </button>

            {/* Existing Symptoms Display */}
            {loadingSymptoms ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyra-ovulation mx-auto mb-2"></div>
                <p className="text-sm text-cyra-muted">Loading symptoms...</p>
              </div>
            ) : selectedDaySymptoms ? (
              <div className="space-y-4">
                <h4 className="text-lg font-serif font-semibold text-cyra-text mb-3">Logged Symptoms</h4>
                
                {/* Feelings */}
                {selectedDaySymptoms.feelings?.length > 0 && (
                  <div className="bg-pink-50 rounded-xl p-4 border border-pink-200">
                    <p className="text-xs font-semibold text-pink-700 uppercase tracking-wider mb-2">😊 Feelings</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedDaySymptoms.feelings.map((feeling, idx) => (
                        <span key={idx} className="px-2 py-1 bg-pink-500 text-white text-xs rounded-full">
                          {feeling}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Mood */}
                {selectedDaySymptoms.mood?.length > 0 && (
                  <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                    <p className="text-xs font-semibold text-purple-700 uppercase tracking-wider mb-2">🎭 Mood</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedDaySymptoms.mood.map((mood, idx) => (
                        <span key={idx} className="px-2 py-1 bg-purple-500 text-white text-xs rounded-full">
                          {mood}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Physical Symptoms */}
                {selectedDaySymptoms.physicalSymptoms?.length > 0 && (
                  <div className="bg-rose-50 rounded-xl p-4 border border-rose-200">
                    <p className="text-xs font-semibold text-rose-700 uppercase tracking-wider mb-2">🤕 Physical Symptoms</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedDaySymptoms.physicalSymptoms.map((symptom, idx) => (
                        <span key={idx} className="px-2 py-1 bg-rose-500 text-white text-xs rounded-full">
                          {symptom}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Menstrual Flow */}
                {selectedDaySymptoms.menstrualFlow?.length > 0 && (
                  <div className="bg-red-50 rounded-xl p-4 border border-red-200">
                    <p className="text-xs font-semibold text-red-700 uppercase tracking-wider mb-2">🩸 Menstrual Flow</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedDaySymptoms.menstrualFlow.map((flow, idx) => (
                        <span key={idx} className="px-2 py-1 bg-red-500 text-white text-xs rounded-full">
                          {flow}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Activities */}
                {selectedDaySymptoms.activities?.length > 0 && (
                  <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                    <p className="text-xs font-semibold text-green-700 uppercase tracking-wider mb-2">🏃‍♀️ Activities</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedDaySymptoms.activities.map((activity, idx) => (
                        <span key={idx} className="px-2 py-1 bg-green-500 text-white text-xs rounded-full">
                          {activity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Water Intake */}
                {selectedDaySymptoms.waterIntake?.length > 0 && (
                  <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                    <p className="text-xs font-semibold text-blue-700 uppercase tracking-wider mb-2">💧 Water Intake</p>
                    <p className="text-blue-700 font-medium">{selectedDaySymptoms.waterIntake.join(', ')}</p>
                  </div>
                )}

                {/* Weight */}
                {selectedDaySymptoms.weight && (
                  <div className="bg-teal-50 rounded-xl p-4 border border-teal-200">
                    <p className="text-xs font-semibold text-teal-700 uppercase tracking-wider mb-2">⚖️ Weight</p>
                    <p className="text-teal-700 font-medium">{selectedDaySymptoms.weight} kg</p>
                  </div>
                )}

                {/* Temperature */}
                {selectedDaySymptoms.temperature && (
                  <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
                    <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-2">🌡️ Temperature</p>
                    <p className="text-amber-700 font-medium">{selectedDaySymptoms.temperature} °C</p>
                  </div>
                )}

                {/* Notes */}
                {selectedDaySymptoms.notes && (
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                    <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">📝 Notes</p>
                    <p className="text-slate-700 text-sm">{selectedDaySymptoms.notes}</p>
                  </div>
                )}
              </div>
            ) : selectedDay.hasSymptoms ? (
              <div className="text-center py-8 text-cyra-muted">
                <p className="text-sm">Unable to load symptoms</p>
              </div>
            ) : (
              <div className="text-center py-8 text-cyra-muted">
                <p className="text-sm">No symptoms logged for this day</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Overlay */}
      {selectedDay && (
        <div
          className="fixed inset-0 bg-black/20 z-[55] backdrop-blur-sm transition-opacity"
          onClick={() => setSelectedDay(null)}
        ></div>
      )}

      {/* Period Date Picker Modal */}
      {showDatePicker && (
        <PeriodDatePicker
          currentDate={user.lastPeriodStart}
          onSave={handleSavePeriodDate}
          onCancel={() => setShowDatePicker(false)}
        />
      )}
    </div>
  );
}

export default Calendar;
