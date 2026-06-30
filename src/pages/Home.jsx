import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { getCurrentCycleDay, getCurrentPhase } from '../utils/cycleCalculations';
import CycleTimeline from '../components/CycleTimeline';
import DailyInsight from '../components/DailyInsight';
import CalendarWidget from '../components/CalendarWidget';
import InsightsBar from '../components/InsightsBar';
import TodaysSupport from '../components/TodaysSupport';
import WhatToAvoid from '../components/WhatToAvoid';
import BottomNav from '../components/BottomNav';
import ProfileMenu from '../components/ProfileMenu';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

const Home = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  
  // Track current date to detect when day changes
  const [currentDate, setCurrentDate] = useState(new Date().toDateString());
  
  // Refs for scrolling
  const supportScrollRef = useRef(null);
  const insightsScrollRef = useRef(null);
  
  // Use state to force re-render when period date changes
  const [cycleData, setCycleData] = useState({
    actualCycleDay: getCurrentCycleDay(user.lastPeriodStart, user.cycleLength),
    currentPhase: getCurrentPhase(user.lastPeriodStart, user.cycleLength, user.periodLength)
  });
  
  // Check for date change every minute
  useEffect(() => {
    const checkDateChange = setInterval(() => {
      const newDate = new Date().toDateString();
      if (newDate !== currentDate) {
        console.log('📅 Date changed! Updating cycle data...');
        setCurrentDate(newDate);
        
        // Recalculate cycle data for new day
        const actualCycleDay = getCurrentCycleDay(user.lastPeriodStart, user.cycleLength);
        const currentPhase = getCurrentPhase(user.lastPeriodStart, user.cycleLength, user.periodLength);
        
        console.log('✅ New cycle day:', actualCycleDay);
        console.log('✅ New phase:', currentPhase.name);
        
        setCycleData({ actualCycleDay, currentPhase });
      }
    }, 60000); // Check every minute
    
    return () => clearInterval(checkDateChange);
  }, [currentDate, user.lastPeriodStart, user.cycleLength, user.periodLength]);
  
  // Recalculate when period date or cycle length changes
  useEffect(() => {
    console.log('🔄 Home page recalculating cycle data');
    console.log('📅 Period start:', user.lastPeriodStart);
    console.log('📊 Cycle length:', user.cycleLength);
    console.log('📏 Period length:', user.periodLength);
    
    if (!user.lastPeriodStart) {
      console.warn('⚠️ No period start date set! Using default values.');
      // Set a default period start date to today minus 7 days for demo
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() - 6); // 6 days ago = today is day 7
      console.log('Setting default period start to:', defaultDate.toISOString().split('T')[0]);
      
      const actualCycleDay = getCurrentCycleDay(defaultDate.toISOString().split('T')[0], user.cycleLength);
      const currentPhase = getCurrentPhase(defaultDate.toISOString().split('T')[0], user.cycleLength, user.periodLength);
      
      console.log('✅ Calculated cycle day:', actualCycleDay);
      console.log('✅ Calculated phase:', currentPhase.name);
      
      setCycleData({ actualCycleDay, currentPhase });
      return;
    }
    
    const actualCycleDay = getCurrentCycleDay(user.lastPeriodStart, user.cycleLength);
    const currentPhase = getCurrentPhase(user.lastPeriodStart, user.cycleLength, user.periodLength);
    
    console.log('✅ Calculated cycle day:', actualCycleDay);
    console.log('✅ Calculated phase:', currentPhase.name);
    console.log('📍 Phase boundaries:', currentPhase.startDay, '-', currentPhase.endDay);
    
    // Calculate what today's date is
    const today = new Date();
    console.log('📆 Today:', today.toISOString().split('T')[0]);
    
    if (user.lastPeriodStart) {
      const lastPeriod = new Date(user.lastPeriodStart);
      console.log('🩸 Last period:', lastPeriod.toISOString().split('T')[0]);
      
      const diffTime = today.getTime() - lastPeriod.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      console.log('⏱️ Days since period:', diffDays);
    }
    
    setCycleData({ actualCycleDay, currentPhase });
  }, [user.lastPeriodStart, user.cycleLength, user.periodLength]);

  const handleConsultClick = () => {
    // Navigate to Consultant page
    navigate('/consultant');
  };

  // Scroll functions for Today's Support
  const scrollSupportLeft = () => {
    if (supportScrollRef.current) {
      supportScrollRef.current.scrollBy({ left: -200, behavior: 'smooth' });
    }
  };

  const scrollSupportRight = () => {
    if (supportScrollRef.current) {
      supportScrollRef.current.scrollBy({ left: 200, behavior: 'smooth' });
    }
  };

  // Scroll functions for Insights
  const scrollInsightsLeft = () => {
    if (insightsScrollRef.current) {
      insightsScrollRef.current.scrollBy({ left: -200, behavior: 'smooth' });
    }
  };

  const scrollInsightsRight = () => {
    if (insightsScrollRef.current) {
      insightsScrollRef.current.scrollBy({ left: 200, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen pb-32 relative overflow-hidden bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-300">
      {/* Organic flowing background */}
      <div className="absolute inset-0">
        {/* Large flowing blob 1 */}
        <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-gradient-to-br from-pink-200/30 via-rose-200/20 to-transparent rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2"></div>
        
        {/* Large flowing blob 2 */}
        <div className="absolute top-1/2 right-0 w-[700px] h-[700px] bg-gradient-to-bl from-orange-200/30 via-amber-200/20 to-transparent rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
        
        {/* Center accent blob */}
        <div className="absolute top-1/2 left-1/2 w-[600px] h-[600px] bg-gradient-to-r from-yellow-100/20 via-orange-100/15 to-rose-100/20 rounded-full blur-2xl transform -translate-x-1/2 -translate-y-1/2"></div>
        
        {/* Bottom flowing blob */}
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-gradient-to-tr from-amber-200/25 via-orange-100/15 to-transparent rounded-full blur-3xl transform translate-y-1/2"></div>
        
        {/* Subtle texture overlay */}
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: `radial-gradient(circle at 20% 50%, rgba(255, 237, 213, 0.3) 0%, transparent 50%),
                           radial-gradient(circle at 80% 80%, rgba(254, 215, 170, 0.3) 0%, transparent 50%),
                           radial-gradient(circle at 40% 20%, rgba(253, 186, 116, 0.2) 0%, transparent 50%)`
        }}></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <header className="px-4 sm:px-6 md:px-8 py-4 sm:py-5 flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-serif text-slate-600">Cyra</h1>
          <ProfileMenu />
        </header>

      {/* Main Container */}
      <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8">
        {/* 3-Column Grid - Responsive */}
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr_350px] gap-6 sm:gap-8 items-start">
          
          {/* LEFT COLUMN - Next 7 Days */}
          <div className="w-full order-2 lg:order-1">
            <CycleTimeline />
          </div>

          {/* CENTER COLUMN */}
          <div className="w-full flex flex-col items-center justify-center order-1 lg:order-2 lg:-mt-8">
            {/* Main Day Circle */}
            <div className="w-full max-w-[550px] mx-auto">
              <DailyInsight 
                currentDay={cycleData.actualCycleDay}
                currentPhase={cycleData.currentPhase}
                onLogSymptoms={() => navigate('/log-symptoms')}
                onConsult={handleConsultClick}
              />
            </div>
          </div>

          {/* RIGHT COLUMN - Calendar */}
          <div className="w-full order-3">
            <CalendarWidget />
          </div>
          
        </div>

        {/* Bottom Row - Full Width Below Grid */}
        <div className="w-full mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 sm:gap-8">
          {/* Today's Support - BOTTOM LEFT */}
          <div className="w-full lg:max-w-[600px]">
            <h3 className="text-sm sm:text-base font-semibold text-slate-700 mb-3">Today's Support</h3>
            <div className="relative">
              <button 
                onClick={scrollSupportLeft}
                className="absolute -left-2 sm:-left-3 top-1/2 -translate-y-1/2 z-10 w-7 h-7 sm:w-8 sm:h-8 bg-white/90 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center hover:bg-white transition-all"
              >
                <ChevronLeft size={14} className="sm:w-4 sm:h-4 text-slate-600" />
              </button>
              <button 
                onClick={scrollSupportRight}
                className="absolute -right-2 sm:-right-3 top-1/2 -translate-y-1/2 z-10 w-7 h-7 sm:w-8 sm:h-8 bg-white/90 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center hover:bg-white transition-all"
              >
                <ChevronRight size={14} className="sm:w-4 sm:h-4 text-slate-600" />
              </button>
              
              <div 
                ref={supportScrollRef}
                className="flex gap-2 sm:gap-3 overflow-x-scroll px-4 sm:px-6 pb-3 custom-scrollbar scroll-smooth"
              >
                <div className="min-w-[90px] sm:min-w-[110px] shrink-0">
                  <img src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=250&h=180&fit=crop" alt="Support" className="rounded-lg sm:rounded-xl w-full h-16 sm:h-20 object-cover shadow-md" />
                </div>
                <div className="min-w-[90px] sm:min-w-[110px] shrink-0">
                  <img src="https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=250&h=180&fit=crop" alt="Support" className="rounded-lg sm:rounded-xl w-full h-16 sm:h-20 object-cover shadow-md" />
                </div>
                <div className="min-w-[90px] sm:min-w-[110px] shrink-0">
                  <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=250&h=180&fit=crop" alt="Support" className="rounded-lg sm:rounded-xl w-full h-16 sm:h-20 object-cover shadow-md" />
                </div>
                <div className="min-w-[90px] sm:min-w-[110px] shrink-0">
                  <img src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=250&h=180&fit=crop" alt="Support" className="rounded-lg sm:rounded-xl w-full h-16 sm:h-20 object-cover shadow-md" />
                </div>
                <div className="min-w-[90px] sm:min-w-[110px] shrink-0">
                  <img src="https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=250&h=180&fit=crop" alt="Support" className="rounded-lg sm:rounded-xl w-full h-16 sm:h-20 object-cover shadow-md" />
                </div>
                <div className="min-w-[90px] sm:min-w-[110px] shrink-0">
                  <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=250&h=180&fit=crop" alt="Support" className="rounded-lg sm:rounded-xl w-full h-16 sm:h-20 object-cover shadow-md" />
                </div>
                <div className="min-w-[90px] sm:min-w-[110px] shrink-0">
                  <img src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=250&h=180&fit=crop" alt="Support" className="rounded-lg sm:rounded-xl w-full h-16 sm:h-20 object-cover shadow-md" />
                </div>
              </div>
            </div>
          </div>

          {/* Insights & Data - BOTTOM RIGHT */}
          <div className="w-full lg:w-[550px] lg:ml-24">
            <div className="relative">
              <button 
                onClick={scrollInsightsLeft}
                className="absolute -left-2 sm:-left-3 top-1/2 -translate-y-1/2 z-10 w-7 h-7 sm:w-8 sm:h-8 bg-white/90 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center hover:bg-white transition-all"
              >
                <ChevronLeft size={14} className="sm:w-4 sm:h-4 text-slate-600" />
              </button>
              <button 
                onClick={scrollInsightsRight}
                className="absolute -right-2 sm:-right-3 top-1/2 -translate-y-1/2 z-10 w-7 h-7 sm:w-8 sm:h-8 bg-white/90 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center hover:bg-white transition-all"
              >
                <ChevronRight size={14} className="sm:w-4 sm:h-4 text-slate-600" />
              </button>
              <InsightsBar ref={insightsScrollRef} />
            </div>
          </div>
        </div>

        {/* Additional Sections - Stacked Vertically */}
        <div className="w-full mt-6 sm:mt-8 space-y-4 sm:space-y-6">
          {/* Today's Support Card */}
          <TodaysSupport />

          {/* What to Avoid Card */}
          <WhatToAvoid />
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNav />
      </div>
    </div>
  );
};

export default Home;
