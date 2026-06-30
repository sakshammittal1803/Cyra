import { ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TodaysSupport = () => {
  const navigate = useNavigate();

  const supportItems = [
    {
      type: 'DRINK',
      title: 'Flaxseed Hormone Balance Smoothie',
      subtitle: 'Supports rising estrogen and metabolism',
      ingredients: [
        '1 tbsp flax seeds',
        '1 banana',
        '1 cup milk'
      ],
      color: 'bg-blue-50',
      borderColor: 'border-blue-200',
      filter: 'Drinks'
    },
    {
      type: 'FOOD',
      title: 'Quinoa Power Bowl',
      subtitle: 'Rich in protein and essential nutrients',
      ingredients: [
        '1 cup quinoa',
        'Mixed vegetables',
        'Olive oil dressing'
      ],
      color: 'bg-green-50',
      borderColor: 'border-green-200',
      filter: 'Recipes'
    },
    {
      type: 'EXERCISE',
      title: 'Morning Yoga Flow',
      subtitle: 'Energize your body and mind',
      ingredients: [
        '20 minutes',
        'Sun salutations',
        'Breathing exercises'
      ],
      color: 'bg-purple-50',
      borderColor: 'border-purple-200',
      filter: 'Yoga'
    }
  ];

  const handleCardClick = (filter) => {
    navigate('/remedies', { state: { filter } });
  };

  return (
    <div className="bg-white/70 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-white/60">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-slate-800">Today's Support</h3>
        <button 
          onClick={() => navigate('/remedies')}
          className="text-sm text-teal-600 hover:text-teal-700 font-medium flex items-center gap-1"
        >
          All
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="space-y-4">
        {supportItems.map((item, index) => (
          <div 
            key={index}
            className={`${item.color} ${item.borderColor} border rounded-xl p-4 hover:shadow-md transition-all duration-200 cursor-pointer`}
            onClick={() => handleCardClick(item.filter)}
          >
            <div className="mb-2">
              <span className="text-xs font-bold text-slate-600 tracking-wider">{item.type}</span>
              <h4 className="text-base font-bold text-teal-700 mt-1">{item.title}</h4>
              <p className="text-sm text-slate-600 mt-1">{item.subtitle}</p>
            </div>

            <div className="mt-3">
              <p className="text-xs font-semibold text-slate-700 mb-2">Key Ingredients:</p>
              <ul className="space-y-1">
                {item.ingredients.map((ingredient, idx) => (
                  <li key={idx} className="text-xs text-slate-600 flex items-start">
                    <span className="mr-2">•</span>
                    <span>{ingredient}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button 
              onClick={(e) => {
                e.stopPropagation();
                handleCardClick(item.filter);
              }}
              className="mt-3 text-xs text-teal-600 hover:text-teal-700 font-medium flex items-center gap-1"
            >
              View details
              <ChevronRight size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TodaysSupport;
