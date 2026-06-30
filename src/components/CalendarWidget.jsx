import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { getCycleDayForDate, getPhaseByDay, getLunarPhase, calculatePhaseRanges } from '../utils/cycleCalculations';

const CalendarWidget = () => {
  const { user } = useUser();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [days, setDays] = useState([]);
  
  const today = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                      'July', 'August', 'September', 'October', 'November', 'December'];
  
  // Calculate first day of month and number of days
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
  const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  const startingDayOfWeek = firstDayOfMonth.getDay();
  const startOffset = startingDayOfWeek === 0 ? 6 : startingDayOfWeek - 1;

  const daysOfWeek = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  // Recalculate calendar days when period date or month changes
  useEffect(() => {
    // Generate calendar days
    const calendarDays = Array.from({ length: daysInMonth }).map((_, i) => {
      const dayNum = i + 1;
      const date = new Date(currentYear, currentMonth, dayNum);
      
      // Calculate cycle day for this date using user's cycle length
      const cycleDay = getCycleDayForDate(date, user.lastPeriodStart, user.cycleLength);
      
      // Get phase using user's cycle parameters
      const phase = cycleDay ? getPhaseByDay(cycleDay, user.cycleLength, user.periodLength) : null;
      const isCurrent = date.toDateString() === today.toDateString();
      const lunar = getLunarPhase(date);

      return { dayNum, cycleDay, phase, isCurrent, lunar, date };
    });
    
    setDays(calendarDays);
  }, [user.lastPeriodStart, user.cycleLength, user.periodLength, currentMonth, currentYear, daysInMonth]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  return (
    <div className="bg-white/70 backdrop-blur-lg rounded-2xl p-5 shadow-lg border border-white/60">
      {/* Month navigation header */}
      <div className="flex items-center justify-between mb-4">
        <button 
          onClick={handlePrevMonth}
          className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ChevronLeft size={20} className="text-slate-600" />
        </button>
        
        <h3 className="text-base font-bold text-slate-800">
          {monthNames[currentMonth]} {currentYear}
        </h3>
        
        <button 
          onClick={handleNextMonth}
          className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ChevronRight size={20} className="text-slate-600" />
        </button>
      </div>

      {/* Moon phase indicator */}
      <div className="flex items-center justify-center gap-2 mb-4 pb-3 border-b border-slate-200">
        <span className="text-[10px] font-medium text-slate-600">MOON</span>
        <span className="text-xl">{days.find(d => d.isCurrent)?.lunar?.icon || '🌙'}</span>
        <span className="text-[10px] font-medium text-slate-600">
          {days.find(d => d.isCurrent)?.lunar?.name.split(' ')[0] || 'Waxing'}
        </span>
      </div>

      {/* Calendar grid */}
      <div className="space-y-2">
        {/* Days of week */}
        <div className="grid grid-cols-7 gap-1.5 mb-3">
          {daysOfWeek.map((day, index) => (
            <div key={index} className="text-center text-[10px] font-medium text-slate-500">
              {day}
            </div>
          ))}
        </div>

        {/* Dates */}
        <div className="grid grid-cols-7 gap-1.5">
          {/* Empty slots for start of month */}
          {Array.from({ length: startOffset }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square"></div>
          ))}

          {days.map((day) => {
            return (
              <div
                key={day.dayNum}
                className={`
                  aspect-square flex flex-col items-center justify-center rounded-lg text-xs relative
                  ${day.isCurrent 
                    ? 'bg-slate-800 text-white font-bold shadow-md ring-2 ring-slate-800' 
                    : day.phase
                    ? `${day.phase.bgClass}/20 ${day.phase.textClass} hover:${day.phase.bgClass}/30`
                    : 'text-slate-700 hover:bg-slate-100'
                  }
                  transition-all duration-200 cursor-pointer
                `}
              >
                <span>{day.dayNum}</span>
                {day.phase && !day.isCurrent && (
                  <span className={`w-1.5 h-1.5 ${day.phase.bgClass} rounded-full mt-0.5`}></span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Phase legend */}
      <div className="mt-4 pt-3 border-t border-slate-200 grid grid-cols-2 gap-2">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-cyra-menstrual"></div>
          <span className="text-[9px] text-slate-600">Menstrual</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-cyra-follicular"></div>
          <span className="text-[9px] text-slate-600">Follicular</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-cyra-ovulation"></div>
          <span className="text-[9px] text-slate-600">Ovulation</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-cyra-luteal"></div>
          <span className="text-[9px] text-slate-600">Luteal</span>
        </div>
      </div>
    </div>
  );
};

export default CalendarWidget;
