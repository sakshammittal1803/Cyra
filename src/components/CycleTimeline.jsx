import { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { getCurrentCycleDay, getPhaseByDay } from '../utils/cycleCalculations';

const CycleTimeline = () => {
  const { user } = useUser();
  
  // Track current date to detect when day changes
  const [currentDate, setCurrentDate] = useState(new Date().toDateString());
  
  // State to hold the next seven days data
  const [nextSevenDays, setNextSevenDays] = useState([]);
  
  // Function to calculate next 7 days
  const calculateNextSevenDays = () => {
    const today = new Date();
    const currentCycleDay = getCurrentCycleDay(user.lastPeriodStart, user.cycleLength);
    
    // Generate next 7 days
    const days = Array.from({ length: 7 }).map((_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() + index);
      
      // Calculate cycle day for this date using user's cycle parameters
      const cycleDay = ((currentCycleDay - 1 + index) % user.cycleLength) + 1;
      const phase = getPhaseByDay(cycleDay, user.cycleLength, user.periodLength);
      
      // Get day name
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const dayName = dayNames[date.getDay()];
      
      // Determine if this is today
      const isToday = index === 0;
      
      // Phase-specific events
      let event = '';
      let subtext = '';
      
      if (phase.id === 'menstrual') {
        event = 'Menstrual Phase';
        subtext = 'Rest & Restore';
      } else if (phase.id === 'follicular') {
        event = 'Follicular Phase';
        subtext = 'Energy Rising';
      } else if (phase.id === 'ovulation') {
        event = 'Ovulation Peak';
        subtext = 'Peak Energy';
      } else if (phase.id === 'luteal') {
        event = 'Luteal Phase';
        subtext = 'Progesterone Surge';
      }
      
      return {
        day: dayName,
        date: date.getDate(),
        event,
        subtext,
        active: isToday,
        phase,
        cycleDay
      };
    });
    
    return days;
  };
  
  // Check for date change every minute
  useEffect(() => {
    const checkDateChange = setInterval(() => {
      const newDate = new Date().toDateString();
      if (newDate !== currentDate) {
        console.log('📅 CycleTimeline: Date changed! Updating next 7 days...');
        setCurrentDate(newDate);
        setNextSevenDays(calculateNextSevenDays());
      }
    }, 60000); // Check every minute
    
    return () => clearInterval(checkDateChange);
  }, [currentDate, user.lastPeriodStart, user.cycleLength]);
  
  // Recalculate whenever user.lastPeriodStart or user.cycleLength changes
  useEffect(() => {
    setNextSevenDays(calculateNextSevenDays());
  }, [user.lastPeriodStart, user.cycleLength]); // Recalculate when these change

  return (
    <div className="bg-white/70 backdrop-blur-lg rounded-3xl p-5 shadow-lg border border-white/60">
      <h3 className="text-sm font-bold text-slate-700 mb-6">Next 7 Days</h3>
      
      <div className="relative space-y-5">
        {/* Vertical gradient line */}
        <div className="absolute left-[8px] top-2 bottom-2 w-[2px] bg-gradient-to-b from-teal-200 via-teal-400 to-teal-300 rounded-full"></div>
        
        {nextSevenDays.map((item, index) => (
          <div key={index} className="relative flex items-start gap-4 pl-7">
            {/* Dot indicator */}
            <div className={`absolute left-0 w-[18px] h-[18px] rounded-full border-[2.5px] transition-all duration-300 ${
              item.active 
                ? `${item.phase.bgClass} border-transparent shadow-[0_0_10px_rgba(45,212,191,0.5)] scale-110` 
                : `bg-white ${item.phase.ringClass}`
            }`}></div>
            
            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="text-[10px] font-semibold text-slate-500 mb-1">
                {item.day} {item.date}
                {item.active && <span className="ml-1 text-teal-600">(Today)</span>}
              </div>
              <div className={`text-xs font-bold leading-tight mb-0.5 ${item.phase.textClass}`}>
                {item.event}
              </div>
              {item.subtext && (
                <div className="text-[10px] text-slate-500 leading-tight">{item.subtext}</div>
              )}
              <div className="text-[9px] text-slate-400 mt-0.5">Day {item.cycleDay}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CycleTimeline;
