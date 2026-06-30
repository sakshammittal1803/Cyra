import { useUser } from '../context/UserContext';
import { getDaysUntilNextPhase } from '../utils/cycleCalculations';

const DailyInsight = ({ currentDay, currentPhase, onLogSymptoms, onConsult }) => {
  const { user } = useUser();
  const isMale = user.gender === 'male';
  
  // Calculate which day within the current phase (1-7)
  const phaseDay = currentDay - currentPhase.startDay + 1;
  
  // Calculate days until next phase using user's cycle parameters
  const daysUntilNextPhase = getDaysUntilNextPhase(user.lastPeriodStart, user.cycleLength, user.periodLength);
  
  // Get next phase name
  const getNextPhaseName = () => {
    if (currentPhase.id === 'menstrual') return 'Follicular';
    if (currentPhase.id === 'follicular') return 'Ovulation';
    if (currentPhase.id === 'ovulation') return 'Luteal';
    if (currentPhase.id === 'luteal') return 'Menstrual';
    return 'Menstrual';
  };
  
  return (
    <div className="flex flex-col items-center w-full">
      {/* Main circular card - smaller size */}
      <div className="relative w-full max-w-[550px] aspect-square">
        {/* Artistic swirling background - softer colors */}
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-full">
          <div className="absolute inset-0 bg-gradient-to-br from-teal-100/30 via-cyan-100/20 to-blue-100/25 rounded-full blur-3xl"></div>
          <div className="absolute inset-0 bg-gradient-to-tr from-orange-100/20 via-yellow-100/15 to-pink-100/20 rounded-full blur-2xl animate-pulse"></div>
          <div className="absolute inset-0 bg-gradient-to-bl from-purple-100/15 via-indigo-100/10 to-teal-100/20 rounded-full blur-xl"></div>
          
          <div className="absolute w-[85%] h-[85%] rounded-full bg-gradient-to-br from-cyan-50/20 to-teal-50/20 blur-lg"></div>
          <div className="absolute w-[70%] h-[70%] rounded-full bg-gradient-to-tr from-orange-50/10 to-yellow-50/10 blur-md"></div>
          <div className="absolute w-[55%] h-[55%] rounded-full bg-gradient-to-bl from-blue-50/20 to-cyan-50/20"></div>
        </div>

        {/* Main glass card */}
        <div className="relative w-full h-full bg-white/30 backdrop-blur-2xl rounded-full shadow-[0_8px_32px_0_rgba(31,38,135,0.08)] border border-white/40 flex flex-col items-center justify-center p-14">
          {/* Phase badge */}
          <div className={`${currentPhase.bgClass} text-white px-4 py-2 rounded-full text-xs font-bold tracking-[0.15em] mb-6 shadow-sm`}>
            {currentPhase.name.toUpperCase()} PHASE
          </div>

          {/* Day number - showing phase day */}
          <div className="relative mb-4">
            <h1 className={`text-[140px] leading-none font-serif ${currentPhase.textClass}/70 tracking-tight`}>
              Day <span className="font-light">{phaseDay}</span>
            </h1>
          </div>

          {/* Daily insight */}
          <div className="text-center mb-5 max-w-xs">
            <p className="text-[10px] font-bold text-slate-500 tracking-[0.2em] mb-2">DAILY INSIGHT:</p>
            <p className="text-sm text-slate-600 leading-relaxed italic">
              "Day {phaseDay} of {currentPhase.name}: {currentPhase.description || 'Your body is in harmony'}"
            </p>
          </div>
          
          {/* Next phase countdown */}
          <div className="text-center mb-5">
            <p className="text-xs text-slate-500">
              {daysUntilNextPhase} {daysUntilNextPhase === 1 ? 'day' : 'days'} until {getNextPhaseName()} phase
            </p>
          </div>

          {/* Status pills */}
          <div className="flex flex-wrap justify-center gap-2 mb-7">
            <span className="flex items-center gap-2 bg-white/60 backdrop-blur-sm px-3 py-2 rounded-full text-xs font-medium text-slate-600 shadow-sm border border-white/40">
              <span className={`w-2 h-2 ${currentPhase.bgClass} rounded-full`}></span>
              {currentPhase.mood || 'Balanced'}
            </span>
            <span className="flex items-center gap-2 bg-white/60 backdrop-blur-sm px-3 py-2 rounded-full text-xs font-medium text-slate-600 shadow-sm border border-white/40">
              <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
              {currentPhase.energy || 'Moderate'}
            </span>
            <span className="flex items-center gap-2 bg-white/60 backdrop-blur-sm px-3 py-2 rounded-full text-xs font-medium text-slate-600 shadow-sm border border-white/40">
              <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
              Cycle Day {currentDay}/24
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
            <button 
              onClick={onLogSymptoms}
              className={`flex-1 ${currentPhase.bgClass} text-white px-6 py-3 rounded-full font-semibold text-xs shadow-md hover:shadow-lg hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-2`}
            >
              <span className="text-base">{isMale ? '↓' : '+'}</span>
              {isMale ? 'View Symptoms' : "Log Today's Symptoms"}
            </button>
            <button 
              onClick={onConsult}
              className="flex-1 bg-white/70 backdrop-blur-sm text-teal-600 px-6 py-3 rounded-full font-semibold text-xs border-2 border-teal-400/20 hover:bg-teal-50/50 hover:border-teal-400/30 transition-all duration-200 flex items-center justify-center gap-2"
              title="Opens Cyra Consultant app"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              Consult with Us
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyInsight;
