import { AlertTriangle, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const WhatToAvoid = () => {
  const navigate = useNavigate();

  const avoidItems = [
    {
      name: 'Heavy Dairy',
      reason: 'May disrupt hormone balance',
      icon: '🥛'
    },
    {
      name: 'Refined Sugar',
      reason: 'Causes energy crashes',
      icon: '🍬'
    },
    {
      name: 'Fried Foods',
      reason: 'Slows metabolism',
      icon: '🍟'
    },
    {
      name: 'Excess Soy',
      reason: 'Can affect estrogen levels',
      icon: '🫘'
    }
  ];

  const handleNavigateToCautions = () => {
    navigate('/remedies', { state: { filter: 'Gentle Cautions' } });
  };

  return (
    <div className="bg-white/70 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-white/60">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-slate-800">What to Avoid</h3>
        <button 
          onClick={handleNavigateToCautions}
          className="text-sm text-teal-600 hover:text-teal-700 font-medium flex items-center gap-1"
        >
          See All
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center shrink-0">
            <AlertTriangle size={18} className="text-orange-600" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-red-900 mb-1">Avoid During Follicular Phase</h4>
            <p className="text-xs text-red-700">
              During your follicular phase, it's best to limit these items for optimal wellness.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {avoidItems.map((item, index) => (
          <div 
            key={index}
            className="bg-white border border-red-100 rounded-lg p-3 hover:shadow-md transition-all duration-200 cursor-pointer"
            onClick={handleNavigateToCautions}
          >
            <div className="flex items-start gap-2">
              <span className="text-2xl">{item.icon}</span>
              <div className="flex-1">
                <h5 className="text-sm font-bold text-slate-800 mb-1">{item.name}</h5>
                <p className="text-xs text-slate-600">{item.reason}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
        <p className="text-xs text-amber-900 flex items-start gap-2">
          <span className="text-base">💡</span>
          <span>
            <strong>Tip:</strong> Listen to your body and make choices that feel right for you during this phase.
          </span>
        </p>
      </div>
    </div>
  );
};

export default WhatToAvoid;
