import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const RemedyCard = ({ remedy }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate('/remedies');
  };

  const getPhaseConfig = (phase) => {
    const configs = {
      menstrual: { 
        bgClass: 'bg-red-500', 
        textClass: 'text-red-700', 
        lightBgClass: 'bg-red-50',
        borderClass: 'border-red-200'
      },
      follicular: { 
        bgClass: 'bg-green-500', 
        textClass: 'text-green-700', 
        lightBgClass: 'bg-green-50',
        borderClass: 'border-green-200'
      },
      ovulation: { 
        bgClass: 'bg-blue-500', 
        textClass: 'text-blue-700', 
        lightBgClass: 'bg-blue-50',
        borderClass: 'border-blue-200'
      },
      luteal: { 
        bgClass: 'bg-purple-500', 
        textClass: 'text-purple-700', 
        lightBgClass: 'bg-purple-50',
        borderClass: 'border-purple-200'
      }
    };
    return configs[phase] || configs.menstrual;
  };

  const phaseConfig = getPhaseConfig(remedy.phase);

  return (
    <div 
      onClick={handleClick}
      className={`${phaseConfig.lightBgClass} ${phaseConfig.borderClass} border rounded-xl p-4 cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-[1.02] relative overflow-hidden max-w-sm`}
    >
      {/* Phase indicator */}
      <div className={`absolute top-0 left-0 w-1 h-full ${phaseConfig.bgClass}`}></div>
      
      <div className="pl-3">
        {/* Header */}
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1">
            <span className={`text-[10px] uppercase tracking-widest font-bold ${phaseConfig.textClass} block mb-1`}>
              {remedy.phase} phase
            </span>
            <h3 className="font-serif text-sm font-semibold text-cyra-text leading-tight pr-2">
              {remedy.name}
            </h3>
          </div>
          <ChevronRight size={16} className="text-cyra-muted flex-shrink-0 mt-1" />
        </div>

        {/* Benefit */}
        <p className="text-xs text-cyra-text/70 mb-3 leading-relaxed">
          {remedy.benefit}
        </p>

        {/* Key ingredients preview */}
        {remedy.ingredients && remedy.ingredients.length > 0 && (
          <div className="mb-3">
            <span className="text-xs font-medium text-cyra-text/80 block mb-1">Key ingredients:</span>
            <div className="flex flex-wrap gap-1">
              {remedy.ingredients.slice(0, 3).map((ingredient, i) => (
                <span key={i} className="text-xs bg-white/60 px-2 py-0.5 rounded text-cyra-text/70">
                  {ingredient.split(' ').slice(-2).join(' ')}
                </span>
              ))}
              {remedy.ingredients.length > 3 && (
                <span className="text-xs text-cyra-muted">+{remedy.ingredients.length - 3} more</span>
              )}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-cyra-text/60">
            Tap for full recipe
          </span>
          <div className={`w-6 h-6 ${phaseConfig.lightBgClass} rounded-full flex items-center justify-center`}>
            <ChevronRight size={12} className={phaseConfig.textClass} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RemedyCard;