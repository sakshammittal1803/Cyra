import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Droplets, ChevronRight, Home, Calendar, Heart, Bot, Menu, CalendarPlus } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { getCurrentCycleDay, getCurrentPhase, getDaysUntilNextPhase, getLunarPhase, PHASES } from '../utils/cycleCalculations';
import { energyInsights } from '../data/mockData';
import { getDailyMessage } from '../data/dailyMessages';
import PeriodDatePicker from '../components/PeriodDatePicker';
import ProfileMenu from '../components/ProfileMenu';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, updateCycleData } = useUser();
  const [hydrationLevel, setHydrationLevel] = useState(5); // 5 out of 8 glasses
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  // Calculate current cycle day and phase dynamically using user's cycle parameters
  const currentDay = getCurrentCycleDay(user.lastPeriodStart, user.cycleLength);
  const currentPhase = getCurrentPhase(user.lastPeriodStart, user.cycleLength, user.periodLength);
  const daysUntilNextPhase = getDaysUntilNextPhase(user.lastPeriodStart, user.cycleLength, user.periodLength);
  const lunarPhase = getLunarPhase(new Date());
  
  // Get next phase name
  const phases = [PHASES.MENSTRUAL, PHASES.FOLLICULAR, PHASES.OVULATION, PHASES.LUTEAL];
  const currentIndex = phases.findIndex(p => p.id === currentPhase.id);
  const nextPhase = phases[(currentIndex + 1) % phases.length];
  
  // Get daily message for current cycle day
  const dailyMessage = getDailyMessage(currentDay);
  const energyInsight = dailyMessage.insight;

  const handleSavePeriodDate = async (date) => {
    await updateCycleData({ lastPeriodStart: date });
    setShowDatePicker(false);
  };

  // Phase configuration - use dynamic phase colors
  const phaseConfig = {
    [PHASES.MENSTRUAL.id]: { color: PHASES.MENSTRUAL.bgClass, name: PHASES.MENSTRUAL.name.toUpperCase() + ' PHASE', textColor: PHASES.MENSTRUAL.textClass },
    [PHASES.FOLLICULAR.id]: { color: PHASES.FOLLICULAR.bgClass, name: PHASES.FOLLICULAR.name.toUpperCase() + ' PHASE', textColor: PHASES.FOLLICULAR.textClass },
    [PHASES.OVULATION.id]: { color: PHASES.OVULATION.bgClass, name: PHASES.OVULATION.name.toUpperCase() + ' PHASE', textColor: PHASES.OVULATION.textClass },
    [PHASES.LUTEAL.id]: { color: PHASES.LUTEAL.bgClass, name: PHASES.LUTEAL.name.toUpperCase() + ' PHASE', textColor: PHASES.LUTEAL.textClass }
  };

  const phaseColors = [
    PHASES.MENSTRUAL.bgClass,
    PHASES.FOLLICULAR.bgClass,
    PHASES.OVULATION.bgClass,
    PHASES.LUTEAL.bgClass
  ];

  // Phase-specific background gradients
  const phaseBackgrounds = {
    menstrual: 'from-red-50 via-pink-50 to-rose-50',
    follicular: 'from-green-50 via-emerald-50 to-teal-50',
    ovulation: 'from-yellow-50 via-orange-50 to-amber-50',
    luteal: 'from-purple-50 via-violet-50 to-indigo-50'
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${phaseBackgrounds[currentPhase.id]} transition-all duration-700`}>
      {/* Topographic pattern overlay */}
      <div className="fixed inset-0 opacity-5 pointer-events-none">
        <div className="w-full h-full" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23E5D5C8' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }}></div>
      </div>
      {/* Header */}
      <header className="relative z-10 px-6 py-4 flex items-center justify-between">
        {/* Phase Dots */}
        <div className="flex items-center space-x-2">
          {phaseColors.map((color, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full ${color} ${
                index === currentIndex ? 'animate-pulse shadow-lg' : ''
              }`}
            ></div>
          ))}
        </div>

        {/* Background Updates Badge */}
        <div className="absolute left-1/2 transform -translate-x-1/2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm border border-white/50">
          <button 
            onClick={() => setShowDatePicker(true)}
            className="text-xs font-medium text-cyra-text hover:text-cyra-menstrual transition-colors"
          >
            {user.lastPeriodStart ? 'Update Period Date' : 'Set Period Date'}
          </button>
        </div>

        {/* App Name */}
        <h1 className="text-2xl font-serif font-bold text-cyra-text">Cyra</h1>

        {/* Profile Menu and Moon Phase */}
        <div className="flex items-center space-x-3">
          {/* Moon Phase */}
          <div className="flex items-center space-x-2">
            <div className="flex flex-col items-end">
              <span className="text-xs text-cyra-muted">{lunarPhase.name.split(' ')[0]}</span>
            </div>
            <div className="w-6 h-6 relative">
              <span className="text-2xl">{lunarPhase.icon}</span>
            </div>
          </div>
          
          <ProfileMenu />
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 px-6 pb-32">
        {/* Period Date Setup Prompt */}
        {!user.lastPeriodStart && (
          <div className="mb-6 bg-gradient-to-r from-cyra-menstrual/10 to-cyra-follicular/10 border-2 border-cyra-menstrual/30 rounded-3xl p-6 shadow-lg">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-cyra-menstrual rounded-full flex items-center justify-center shrink-0">
                <CalendarPlus className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-serif font-semibold text-cyra-text mb-2">
                  Set Your Cycle Start Date
                </h3>
                <p className="text-sm text-cyra-text/80 mb-4">
                  To track your cycle accurately and get personalized insights, please set the first day of your last period.
                </p>
                <button
                  onClick={() => setShowDatePicker(true)}
                  className="px-4 py-2 bg-cyra-menstrual text-white rounded-xl font-medium hover:bg-cyra-menstrual/90 transition-colors"
                >
                  Set Period Date
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Hero Section */}
        <section className="text-center py-8 space-y-6">
          {/* Phase Badge */}
          <div className={`inline-flex items-center px-4 py-2 ${currentPhase.bgClass} rounded-full`}>
            <span className="text-xs font-semibold text-white tracking-widest uppercase">
              {phaseConfig[currentPhase.id].name}
            </span>
          </div>

          {/* Day Display */}
          <h2 className={`text-8xl md:text-9xl font-serif font-light ${currentPhase.textClass}`}>
            Day {currentDay}
          </h2>

          {/* Daily Insight */}
          <p className="text-cyra-text/80 italic max-w-md mx-auto leading-relaxed">
            "{energyInsight}"
          </p>

          {/* Status Chips */}
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <div className="flex items-center space-x-2 bg-white/70 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm">
              <span className="text-lg">🌤</span>
              <span className="text-sm font-medium text-cyra-text">{dailyMessage.mood}</span>
            </div>
            <div className="flex items-center space-x-2 bg-white/70 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm">
              <span className="text-lg">🔋</span>
              <span className="text-sm font-medium text-cyra-text">{dailyMessage.energy}</span>
            </div>
            <div className="flex items-center space-x-2 bg-white/70 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm">
              <span className="text-lg">🌕</span>
              <span className="text-sm font-medium text-cyra-text">{nextPhase.name} in {daysUntilNextPhase} Days</span>
            </div>
          </div>

          {/* Hydration Tracker */}
          <div className="flex flex-col items-center space-y-3 mt-8">
            {/* Daily Tip */}
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl px-6 py-4 shadow-sm border border-white/50 max-w-md mb-4">
              <div className="flex items-start space-x-3">
                <span className="text-2xl">💡</span>
                <div>
                  <p className="text-xs font-semibold text-cyra-text uppercase tracking-wider mb-1">Today's Tip</p>
                  <p className="text-sm text-cyra-text/80">{dailyMessage.tip}</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Droplets size={16} className="text-blue-500" />
              <span className="text-sm font-medium text-cyra-text">Hydration:</span>
            </div>
            <div className="flex items-center space-x-1">
              {[...Array(8)].map((_, i) => (
                <span
                  key={i}
                  className={`text-lg ${
                    i < hydrationLevel ? 'opacity-100' : 'opacity-30'
                  }`}
                >
                  💧
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Today's Support Section */}
        <section className="mt-12">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-serif font-semibold text-cyra-text">Today's Support</h3>
            <button className="flex items-center text-cyra-muted hover:text-cyra-text transition-colors">
              <span className="text-sm">All</span>
              <ChevronRight size={16} className="ml-1" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Drink Card - Wider */}
            <div className="md:col-span-2 bg-white/60 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-white/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              <span className="text-xs font-bold uppercase tracking-widest text-cyra-muted mb-3 block">
                DRINK
              </span>
              <h4 className={`text-xl font-serif font-semibold ${currentPhase.textClass} mb-2`}>
                Fenugreek (Methi) Water
              </h4>
              <p className="text-sm text-cyra-text/80 mb-4">
                Reduces menstrual cramps and bloating
              </p>
              <div className="bg-white/50 rounded-2xl p-4">
                <p className="text-sm text-cyra-text leading-relaxed">
                  Soak 1 tsp seeds overnight. Drink warm...
                </p>
              </div>
            </div>

            {/* Cramps Card - Narrower */}
            <div className="bg-white/60 backdrop-blur-sm rounded-3xl p-6 shadow-lg border border-white/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer">
              <div className="flex flex-col items-start space-y-4">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">😊</span>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-cyra-text mb-2">Cramps?</h4>
                  <p className="text-sm text-cyra-text/80 leading-relaxed">
                    This annoying pain can be made a bit less annoying. Try these yoga poses to experience relief →
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-md rounded-full px-6 py-3 shadow-2xl border border-white/50">
        <div className="flex items-center space-x-8">
          <button className={`flex flex-col items-center space-y-1 ${currentPhase.textClass}`}>
            <Home size={20} />
            <span className="text-xs font-medium">Home</span>
          </button>
          <button 
            onClick={() => navigate('/calendar')}
            className="flex flex-col items-center space-y-1 text-cyra-muted hover:text-cyra-text transition-colors"
          >
            <Calendar size={20} />
            <span className="text-xs font-medium">Calendar</span>
          </button>
          <button 
            onClick={() => navigate('/remedies')}
            className="flex flex-col items-center space-y-1 text-cyra-muted hover:text-cyra-text transition-colors"
          >
            <Droplets size={20} />
            <span className="text-xs font-medium">Remedies</span>
          </button>
          <button 
            onClick={() => navigate('/partner')}
            className="flex flex-col items-center space-y-1 text-cyra-muted hover:text-cyra-text transition-colors"
          >
            <Heart size={20} />
            <span className="text-xs font-medium">Partner</span>
          </button>
          <button 
            onClick={() => navigate('/chat')}
            className="flex flex-col items-center space-y-1 text-cyra-muted hover:text-cyra-text transition-colors"
          >
            <Bot size={20} />
            <span className="text-xs font-medium">CyraAI</span>
          </button>
          <button 
            onClick={() => navigate('/menu')}
            className="flex flex-col items-center space-y-1 text-cyra-muted hover:text-cyra-text transition-colors"
          >
            <Menu size={20} />
            <span className="text-xs font-medium">Menu</span>
          </button>
        </div>
      </nav>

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
};

export default Dashboard;