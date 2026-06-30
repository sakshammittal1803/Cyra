import { useState } from 'react';

const CycleScale = () => {
  const [activeStep, setActiveStep] = useState(2); // Current active phase

  const phases = [
    { id: 1, label: 'Energy Rising', color: 'bg-green-400' },
    { id: 2, label: 'Hormone Shift', color: 'bg-teal-400' },
    { id: 3, label: 'Peak Phase', color: 'bg-yellow-400' },
    { id: 4, label: 'Transition', color: 'bg-orange-400' },
    { id: 5, label: 'Recovery', color: 'bg-purple-400' },
  ];

  return (
    <div className="bg-white/60 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-white/50">
      <h3 className="text-lg font-semibold text-gray-800 mb-6">Cycle Insights</h3>
      
      <div className="relative">
        {/* Vertical Progress Line */}
        <div className="absolute left-3 top-0 bottom-0 w-1 bg-gradient-to-b from-green-200 via-teal-300 to-purple-200 rounded-full"></div>
        
        {/* Active Progress Fill */}
        <div 
          className="absolute left-3 top-0 w-1 bg-gradient-to-b from-green-400 via-teal-400 to-yellow-400 rounded-full transition-all duration-500"
          style={{ height: `${(activeStep / phases.length) * 100}%` }}
        ></div>

        {/* Phase Steps */}
        <div className="space-y-8 relative">
          {phases.map((phase, index) => (
            <div
              key={phase.id}
              className="flex items-center space-x-4 cursor-pointer group"
              onClick={() => setActiveStep(phase.id)}
            >
              {/* Dot Indicator */}
              <div className={`relative z-10 flex items-center justify-center transition-all duration-300 ${
                phase.id === activeStep 
                  ? 'w-7 h-7' 
                  : 'w-5 h-5 group-hover:w-6 group-hover:h-6'
              }`}>
                <div className={`w-full h-full rounded-full ${
                  phase.id === activeStep 
                    ? `${phase.color} shadow-lg animate-pulse` 
                    : 'bg-gray-300 group-hover:bg-gray-400'
                } transition-all duration-300`}></div>
                
                {/* Glow Effect for Active */}
                {phase.id === activeStep && (
                  <div className={`absolute inset-0 ${phase.color} opacity-30 blur-md rounded-full`}></div>
                )}
              </div>

              {/* Label */}
              <span className={`text-sm font-medium transition-all duration-300 ${
                phase.id === activeStep 
                  ? 'text-gray-900 font-semibold' 
                  : 'text-gray-600 group-hover:text-gray-800'
              }`}>
                {phase.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CycleScale;
