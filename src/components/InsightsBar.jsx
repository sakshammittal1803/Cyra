import { TrendingUp, Moon, Lightbulb, ChevronRight } from 'lucide-react';
import { forwardRef } from 'react';

const InsightsBar = forwardRef((props, ref) => {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-semibold text-slate-700">Insights & Data</h3>
      </div>

      <div ref={ref} className="flex gap-3 overflow-x-scroll pb-3 custom-scrollbar scroll-smooth">
        {/* Mini Mood Chart */}
        <div className="min-w-[140px] bg-white/70 backdrop-blur-md rounded-xl p-3 shadow-md border border-white/60 hover:shadow-lg transition-all duration-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-semibold text-slate-700">Mini Mood</span>
          </div>
          
          {/* Simple line chart */}
          <div className="h-12 flex items-end justify-between gap-0.5">
            {[30, 50, 35, 65, 45, 75, 60].map((height, i) => (
              <div 
                key={i} 
                className="flex-1 bg-gradient-to-t from-slate-300 to-slate-200 rounded-t-sm"
                style={{ height: `${height}%` }}
              ></div>
            ))}
          </div>
        </div>

        {/* Sleep Quality */}
        <div className="min-w-[140px] bg-white/70 backdrop-blur-md rounded-xl p-3 shadow-md border border-white/60 hover:shadow-lg transition-all duration-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
              <Moon size={16} className="text-purple-500" />
            </div>
            <div>
              <p className="text-[10px] font-semibold text-slate-700 leading-tight">Sleep</p>
              <p className="text-[10px] font-semibold text-slate-700 leading-tight">Quality</p>
            </div>
          </div>
        </div>

        {/* Personalized Wellness Tip */}
        <div className="min-w-[200px] bg-gradient-to-br from-orange-50 to-yellow-50 backdrop-blur-md rounded-xl p-3 shadow-md border border-orange-100/50 hover:shadow-lg transition-all duration-200">
          <div className="flex items-start gap-2">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shrink-0 shadow-sm">
              <Lightbulb size={14} className="text-orange-500" />
            </div>
            <div className="flex-1">
              <h4 className="text-[10px] font-bold text-slate-800 mb-1">Personalized Wellness Tip</h4>
              <p className="text-[9px] text-slate-600 leading-relaxed">
                Try a 10-minute yoga flow today for peak energy.
              </p>
            </div>
            <ChevronRight size={14} className="text-slate-400 shrink-0" />
          </div>
        </div>

        {/* Energy Levels */}
        <div className="min-w-[140px] bg-white/70 backdrop-blur-md rounded-xl p-3 shadow-md border border-white/60 hover:shadow-lg transition-all duration-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <TrendingUp size={16} className="text-green-500" />
            </div>
            <div>
              <p className="text-[10px] font-semibold text-slate-700 leading-tight">Energy</p>
              <p className="text-[10px] font-semibold text-slate-700 leading-tight">Levels</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

InsightsBar.displayName = 'InsightsBar';

export default InsightsBar;
