import { useState, useEffect, useRef } from 'react';
import { useUser } from '../context/UserContext';
import { useLocation } from 'react-router-dom';

const RemediesFixed = () => {
  const { user } = useUser();
  const [filter, setFilter] = useState('All');
  const location = useLocation();
  const highlightedRemedyRef = useRef(null);

  // Check if we should set a specific filter from navigation state
  useEffect(() => {
    if (location.state?.activeFilter) {
      setFilter(location.state.activeFilter);
    }
    if (location.state?.filter) {
      setFilter(location.state.filter);
    }
  }, [location.state]);

  // Comprehensive cycle-specific remedies data
  const remedies = {
    drinks: [
      // Menstrual Phase Drinks (Days 1-5)
      {
        id: 'd1',
        name: 'Iron Restoration Sesame-Jaggery Drink',
        phase: 'menstrual',
        benefit: 'Replenishes iron, reduces cramps, restores minerals',
        ingredients: ['1 tsp roasted black sesame seeds', '1 cup warm milk/almond milk', '1 tsp jaggery', 'pinch dry ginger powder'],
        prep: 'Grind sesame seeds into fine powder. Heat milk and add jaggery and ginger powder. Stir in sesame powder and serve warm.',
        nutritionalRole: 'Sesame → iron and calcium replenishment, Jaggery → supports hemoglobin recovery, Ginger → anti-inflammatory, reduces cramps',
        videoUrl: 'https://www.instagram.com/reel/DUoFkyFkT4e/'
      },
      {
        id: 'd2',
        name: 'Basil Seed Electrolyte Drink',
        phase: 'menstrual',
        benefit: 'Cooling support, replenishes electrolytes',
        ingredients: ['1 tsp soaked basil seeds', '1 glass coconut water', '1 tsp lemon juice', 'pinch pink salt'],
        prep: 'Soak basil seeds for 10 minutes. Mix into coconut water with lemon and salt.',
        nutritionalRole: 'Basil seeds → cooling and digestive support, Coconut water → replenishes electrolytes, Lemon → improves mineral absorption',
        videoUrl: 'https://www.instagram.com/reel/DRuGUImgSX_/'
      },
      // Follicular Phase Drinks (Days 6-13)
      {
        id: 'd3',
        name: 'Flaxseed Hormone Balance Smoothie',
        phase: 'follicular',
        benefit: 'Supports rising estrogen and metabolism',
        ingredients: ['1 tbsp flax seeds', '1 banana', '1 cup milk', '1 date', 'pinch cinnamon'],
        prep: 'Blend all ingredients until smooth.',
        nutritionalRole: 'Flax seeds → lignans that help regulate estrogen levels, Banana → potassium for energy balance',
        videoUrl: 'https://www.youtube.com/results?search_query=flaxseed+smoothie+recipe'
      },
      {
        id: 'd4',
        name: 'Flaxseed Lemon Detox Water',
        phase: 'follicular',
        benefit: 'Detoxification and hormone support',
        ingredients: ['1 tsp soaked flax seeds', 'warm water', 'lemon juice', 'honey'],
        prep: 'Soak flax seeds overnight. Mix with warm water, lemon juice, and honey.',
        nutritionalRole: 'Flax seeds → omega-3 fatty acids for hormone balance, Lemon → vitamin C and detox support',
        videoUrl: 'https://www.youtube.com/results?search_query=flaxseed+detox+water'
      },
      // Ovulation Phase Drinks (Days 14-16)
      {
        id: 'd5',
        name: 'Pumpkin Seed Yogurt Bowl',
        phase: 'ovulation',
        benefit: 'Antioxidants and reproductive health support',
        ingredients: ['½ cup curd', '1 tbsp pumpkin seeds', 'mango pieces', 'honey'],
        prep: 'Mix curd with pumpkin seeds, add mango pieces and drizzle with honey.',
        nutritionalRole: 'Zinc → supports egg quality, Probiotics → gut-hormone connection',
        videoUrl: 'https://www.youtube.com/results?search_query=pumpkin+seed+yogurt+bowl'
      },
      // Luteal Phase Drinks (Days 17-28)
      {
        id: 'd6',
        name: 'Basil Seed Cocoa Drink',
        phase: 'luteal',
        benefit: 'Reduces mood swings, supports progesterone',
        ingredients: ['basil seeds', 'warm milk', 'cocoa powder', 'honey'],
        prep: 'Soak basil seeds. Heat milk, add cocoa powder and honey. Mix in basil seeds.',
        nutritionalRole: 'Magnesium + antioxidants help reduce mood swings',
        videoUrl: 'https://www.youtube.com/results?search_query=basil+seed+cocoa+drink'
      }
    ],
    recipes: [
      // Menstrual Phase Recipes (Days 1-5)
      {
        id: 'r1',
        name: 'Pumpkin Seed Energy Mix',
        phase: 'menstrual',
        focus: 'Iron restoration and energy',
        ingredients: ['2 tbsp pumpkin seeds', '1 tbsp crushed peanuts', '1 tbsp grated jaggery', '½ tsp ghee'],
        method: 'Dry roast pumpkin seeds. Mix with peanuts and melted jaggery. Shape into small bite-sized balls.',
        nutritionalRole: 'Pumpkin seeds → magnesium for muscle relaxation, Jaggery → natural iron source, Healthy fats → sustained energy',
        videoUrl: 'https://www.instagram.com/reel/DR8cNKIE5t2/'
      },
      // Follicular Phase Recipes (Days 6-13)
      {
        id: 'r2',
        name: 'Pumpkin Seed Green Chutney',
        phase: 'follicular',
        focus: 'Hormone balance and detox',
        ingredients: ['2 tbsp pumpkin seeds', 'mint leaves', 'coriander leaves', 'lemon juice', 'green chilli', 'salt'],
        method: 'Blend all ingredients into a smooth chutney.',
        nutritionalRole: 'Pumpkin seeds → zinc supports ovarian function, Herbs → detoxification support',
        videoUrl: 'https://www.youtube.com/watch?v=XmfpHhQx0gQ'
      },
      {
        id: 'r3',
        name: 'Flaxseed Oat Breakfast Bowl',
        phase: 'follicular',
        focus: 'Stable energy and hormone support',
        ingredients: ['½ cup oats', '1 tbsp flax seeds', 'chopped seasonal fruit', 'honey'],
        method: 'Cook oats and top with flax seeds and fruit. Drizzle with honey.',
        nutritionalRole: 'Fiber improves hormone metabolism, Stable glucose supports follicle development',
        videoUrl: 'https://www.instagram.com/reel/DLIRoR_xwyY/'
      },
      // Ovulation Phase Recipes (Days 14-16)
      {
        id: 'r4',
        name: 'Seed Antioxidant Trail Mix',
        phase: 'ovulation',
        focus: 'Antioxidants and reproductive health',
        ingredients: ['pumpkin seeds', 'sunflower seeds', 'flax seeds', 'almonds'],
        method: 'Mix all seeds and nuts. Store in airtight container.',
        nutritionalRole: 'Mixed seeds → comprehensive mineral profile for optimal reproductive health',
        videoUrl: 'https://www.youtube.com/results?search_query=seed+trail+mix+recipe'
      },
      // Luteal Phase Recipes (Days 17-28)
      {
        id: 'r5',
        name: 'Sesame-Flax Hormone Powder',
        phase: 'luteal',
        focus: 'Progesterone support',
        ingredients: ['sesame seeds', 'flax seeds'],
        method: 'Roast sesame and flax seeds and grind into powder. Add to roti dough, smoothies, or yogurt.',
        nutritionalRole: 'Supports progesterone production and reduces PMS symptoms',
        videoUrl: 'https://www.youtube.com/results?search_query=sesame+flax+seed+powder'
      },
      {
        id: 'r6',
        name: 'Sesame Jaggery Energy Bites',
        phase: 'luteal',
        focus: 'PMS fatigue relief',
        ingredients: ['sesame seeds', 'jaggery', 'ghee'],
        method: 'Roast sesame seeds, mix with melted jaggery and ghee. Form into small balls.',
        nutritionalRole: 'Rich in calcium and magnesium → helps reduce PMS fatigue',
        videoUrl: 'https://www.youtube.com/results?search_query=sesame+jaggery+ladoo'
      }
    ],
    yoga: [
      { id: 'y1', name: 'Child\'s Pose', phase: 'menstrual', benefit: 'Deep relaxation and cramp relief', duration: '3-5 minutes', videoUrl: 'https://www.youtube.com/results?search_query=child+pose+yoga+tutorial' },
      { id: 'y2', name: 'Cat-Cow Stretch', phase: 'menstrual', benefit: 'Gentle spine mobility, reduces back pain', duration: '2-3 minutes', videoUrl: 'https://www.youtube.com/results?search_query=cat+cow+stretch+yoga' },
      { id: 'y3', name: 'Supine Spinal Twist', phase: 'menstrual', benefit: 'Digestive support, lower back relief', duration: '2-3 minutes each side', videoUrl: 'https://www.youtube.com/results?search_query=supine+spinal+twist+yoga' },
      { id: 'y4', name: 'Sun Salutation', phase: 'follicular', benefit: 'Energy building, full body activation', duration: '5-10 minutes', videoUrl: 'https://www.youtube.com/results?search_query=sun+salutation+surya+namaskar' },
      { id: 'y5', name: 'Warrior Poses', phase: 'follicular', benefit: 'Strength building, confidence boost', duration: '3-5 minutes', videoUrl: 'https://www.youtube.com/results?search_query=warrior+pose+yoga+tutorial' },
      { id: 'y6', name: 'Heart Opening Poses', phase: 'ovulation', benefit: 'Emotional openness, chest expansion', duration: '3-5 minutes', videoUrl: 'https://www.youtube.com/results?search_query=heart+opening+yoga+poses' },
      { id: 'y7', name: 'Hip Openers', phase: 'ovulation', benefit: 'Pelvic circulation, reproductive health', duration: '5-7 minutes', videoUrl: 'https://www.youtube.com/results?search_query=hip+opener+yoga+poses' },
      { id: 'y8', name: 'Restorative Poses', phase: 'luteal', benefit: 'Stress relief, nervous system calm', duration: '5-10 minutes', videoUrl: 'https://www.youtube.com/results?search_query=restorative+yoga+poses' },
      { id: 'y9', name: 'Legs Up Wall', phase: 'luteal', benefit: 'Reduces bloating, calms mind', duration: '5-15 minutes', videoUrl: 'https://www.youtube.com/results?search_query=legs+up+the+wall+pose+viparita+karani' }
    ],
    avoidances: [
      // Menstrual Phase Avoidances (Days 1-7)
      {
        id: 'a1',
        name: 'Cold Foods & Drinks',
        phase: 'menstrual',
        category: 'drinks',
        reason: 'Can worsen cramps and slow blood flow',
        examples: ['Ice cream', 'Cold water', 'Frozen desserts', 'Chilled beverages'],
        impact: 'May increase menstrual pain and discomfort'
      },
      {
        id: 'a2',
        name: 'Caffeine & Alcohol',
        phase: 'menstrual',
        category: 'drinks',
        reason: 'Dehydrates body and increases cramping',
        examples: ['Coffee', 'Energy drinks', 'Wine', 'Beer', 'Strong tea'],
        impact: 'Can worsen bloating and breast tenderness'
      },
      {
        id: 'a3',
        name: 'Salty & Processed Foods',
        phase: 'menstrual',
        category: 'food',
        reason: 'Increases water retention and bloating',
        examples: ['Chips', 'Pickles', 'Canned foods', 'Fast food', 'Processed snacks'],
        impact: 'Worsens bloating and discomfort'
      },
      {
        id: 'a4',
        name: 'Refined Sugar',
        phase: 'menstrual',
        category: 'food',
        reason: 'Causes blood sugar spikes and mood swings',
        examples: ['Candy', 'Pastries', 'Soda', 'Sweetened cereals'],
        impact: 'Increases fatigue and irritability'
      },
      // Follicular Phase Avoidances (Days 8-14)
      {
        id: 'a5',
        name: 'Heavy Dairy Products',
        phase: 'follicular',
        category: 'food',
        reason: 'Can interfere with estrogen metabolism',
        examples: ['Full-fat milk', 'Heavy cream', 'Cheese', 'Butter'],
        impact: 'May disrupt hormone balance'
      },
      {
        id: 'a6',
        name: 'Fried & Greasy Foods',
        phase: 'follicular',
        category: 'food',
        reason: 'Slows metabolism and causes sluggishness',
        examples: ['Deep-fried snacks', 'French fries', 'Fried chicken', 'Pakoras'],
        impact: 'Reduces energy and vitality'
      },
      {
        id: 'a7',
        name: 'Excessive Caffeine',
        phase: 'follicular',
        category: 'drinks',
        reason: 'Can overstimulate and disrupt hormone balance',
        examples: ['Multiple coffees', 'Energy drinks', 'Pre-workout drinks'],
        impact: 'May cause anxiety and sleep issues'
      },
      // Ovulation Phase Avoidances (Days 15-21)
      {
        id: 'a8',
        name: 'Spicy Foods',
        phase: 'ovulation',
        category: 'food',
        reason: 'Can cause inflammation and digestive upset',
        examples: ['Hot peppers', 'Spicy curries', 'Hot sauce', 'Wasabi'],
        impact: 'May increase body heat and discomfort'
      },
      {
        id: 'a9',
        name: 'Alcohol',
        phase: 'ovulation',
        category: 'drinks',
        reason: 'Interferes with egg quality and hormone balance',
        examples: ['Wine', 'Beer', 'Cocktails', 'Spirits'],
        impact: 'Can affect fertility and reproductive health'
      },
      {
        id: 'a10',
        name: 'Processed Meats',
        phase: 'ovulation',
        category: 'food',
        reason: 'Contains hormones and preservatives',
        examples: ['Bacon', 'Sausages', 'Deli meats', 'Hot dogs'],
        impact: 'May disrupt natural hormone levels'
      },
      // Luteal Phase Avoidances (Days 22-28)
      {
        id: 'a11',
        name: 'High-Sodium Foods',
        phase: 'luteal',
        category: 'food',
        reason: 'Worsens PMS bloating and water retention',
        examples: ['Salty snacks', 'Soy sauce', 'Canned soups', 'Processed foods'],
        impact: 'Increases bloating and breast tenderness'
      },
      {
        id: 'a12',
        name: 'Refined Carbohydrates',
        phase: 'luteal',
        category: 'food',
        reason: 'Causes blood sugar crashes and mood swings',
        examples: ['White bread', 'Pasta', 'Pastries', 'White rice'],
        impact: 'Worsens PMS symptoms and cravings'
      },
      {
        id: 'a13',
        name: 'Caffeine',
        phase: 'luteal',
        category: 'drinks',
        reason: 'Increases anxiety and breast tenderness',
        examples: ['Coffee', 'Black tea', 'Energy drinks', 'Soda'],
        impact: 'Worsens PMS mood symptoms'
      },
      {
        id: 'a14',
        name: 'Alcohol',
        phase: 'luteal',
        category: 'drinks',
        reason: 'Depletes B vitamins and worsens mood',
        examples: ['Wine', 'Beer', 'Cocktails'],
        impact: 'Increases PMS depression and irritability'
      }
    ]
  };

  const PHASES = {
    menstrual: { name: 'Menstrual', bgClass: 'bg-red-500', textClass: 'text-red-700', lightBgClass: 'bg-red-100' },
    follicular: { name: 'Follicular', bgClass: 'bg-green-500', textClass: 'text-green-700', lightBgClass: 'bg-green-100' },
    ovulation: { name: 'Ovulation', bgClass: 'bg-blue-500', textClass: 'text-blue-700', lightBgClass: 'bg-blue-100' },
    luteal: { name: 'Luteal', bgClass: 'bg-purple-500', textClass: 'text-purple-700', lightBgClass: 'bg-purple-100' }
  };

  // Handle navigation from Home page - scroll to and highlight specific remedy
  useEffect(() => {
    if (location.state?.highlightRemedyId && location.state?.scrollToRemedy) {
      // Set filter to show drinks
      setFilter('Drinks');
      
      // Wait for DOM to update, then scroll to the remedy
      setTimeout(() => {
        if (highlightedRemedyRef.current) {
          highlightedRemedyRef.current.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
          });
        }
      }, 100);
    }
  }, [location.state]);

  const handleTryRemedy = async (remedy, type) => {
    if (!user || user.isLoading) {
      alert('Please wait for the app to load');
      return;
    }
    
    if (!user.uid || !user.isLoggedIn) {
      alert('Please log in to track remedy usage');
      return;
    }

    // Simple success message without Firebase for now
    alert(`Great! "${remedy.name}" noted. (Firebase integration will save this data)`);
  };

  // Show loading state
  if (user && user.isLoading) {
    return (
      <div className="min-h-screen px-6 py-8 pb-32 md:pb-40 max-w-7xl mx-auto bg-cyra-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-cyra-ovulation border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-cyra-muted">Loading remedies...</p>
        </div>
      </div>
    );
  }

  const categories = ['All', 'Drinks', 'Recipes', 'Yoga', 'Gentle Cautions'];

  return (
    <div className="min-h-screen px-6 py-8 pb-32 md:pb-40 max-w-7xl mx-auto bg-cyra-bg dark:bg-slate-900">
      <header className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-cyra-text dark:text-slate-100 mb-4">Cycle-Specific Remedies</h1>
        <p className="text-cyra-muted dark:text-slate-400 mb-6 leading-relaxed">
          Nourish your body with targeted nutrition and remedies designed for each phase of your menstrual cycle.
        </p>
        
        {/* Phase Goals */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <h3 className="font-semibold text-red-700 mb-1">Menstrual (Days 1-5)</h3>
            <p className="text-xs text-red-600">Replenish iron, reduce cramps, restore minerals</p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <h3 className="font-semibold text-green-700 mb-1">Follicular (Days 6-13)</h3>
            <p className="text-xs text-green-600">Support rising estrogen and metabolism</p>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h3 className="font-semibold text-blue-700 mb-1">Ovulation (Days 14-16)</h3>
            <p className="text-xs text-blue-600">Antioxidants and reproductive health support</p>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
            <h3 className="font-semibold text-purple-700 mb-1">Luteal (Days 17-28)</h3>
            <p className="text-xs text-purple-600">Support progesterone, reduce PMS symptoms</p>
          </div>
        </div>
        
        {/* Filter chips */}
        <div className="flex space-x-2 overflow-x-auto hide-scrollbar pb-2">
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                filter === cat 
                  ? 'bg-cyra-text dark:bg-slate-700 text-white shadow-md' 
                  : 'bg-transparent border border-cyra-muted/30 dark:border-slate-700 text-cyra-muted dark:text-slate-400 hover:border-cyra-text/50 dark:hover:border-slate-600 hover:text-cyra-text dark:hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      <div className="space-y-8">
        {/* Drinks Section */}
        {(filter === 'All' || filter === 'Drinks') && (
          <section>
            <h2 className="text-xl font-serif text-cyra-text dark:text-slate-100 mb-4">Healing Drinks</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {remedies.drinks.map(drink => {
                const phaseConfig = PHASES[drink.phase] || PHASES.menstrual;
                const isHighlighted = location.state?.highlightRemedyId === drink.id;
                return (
                  <div 
                    key={drink.id} 
                    ref={isHighlighted ? highlightedRemedyRef : null}
                    className={`bg-cyra-card dark:bg-slate-800 rounded-2xl p-5 shadow-sm border relative overflow-hidden transition-all duration-500 ${
                      isHighlighted 
                        ? 'border-cyra-ovulation/50 shadow-xl ring-4 ring-cyra-ovulation/20 scale-105' 
                        : 'border-cyra-muted/10 dark:border-slate-700'
                    }`}
                  >
                    <div className={`absolute top-0 left-0 w-1.5 h-full ${phaseConfig.bgClass}`}></div>
                    {isHighlighted && (
                      <div className="absolute top-3 right-3 bg-cyra-ovulation text-white text-xs px-2 py-1 rounded-full animate-pulse">
                        Recommended
                      </div>
                    )}
                    <div className="pl-3">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-serif text-lg font-semibold text-cyra-text dark:text-slate-100 leading-tight">{drink.name}</h3>
                        <span className={`text-[10px] uppercase tracking-widest font-bold ${phaseConfig.textClass} ${phaseConfig.lightBgClass} px-2 py-1 rounded`}>
                          {phaseConfig.name}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-cyra-text/70 mb-3">{drink.benefit}</p>
                      
                      {/* Ingredients */}
                      <div className="mb-3">
                        <span className="text-xs font-semibold text-cyra-text block mb-1">Ingredients:</span>
                        <ul className="text-xs text-cyra-muted space-y-0.5">
                          {drink.ingredients.map((ingredient, i) => (
                            <li key={i} className="flex items-start">
                              <span className="w-1 h-1 bg-cyra-muted rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                              {ingredient}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {/* Preparation */}
                      <div className="mb-3">
                        <span className="text-xs font-semibold text-cyra-text block mb-1">Preparation:</span>
                        <p className="text-xs text-cyra-muted bg-cyra-bg/50 p-2 rounded leading-relaxed">{drink.prep}</p>
                      </div>
                      
                      {/* Nutritional Role */}
                      {drink.nutritionalRole && (
                        <div className="mb-3">
                          <span className="text-xs font-semibold text-cyra-text block mb-1">Why it works:</span>
                          <p className="text-xs text-cyra-muted/80 leading-relaxed">{drink.nutritionalRole}</p>
                        </div>
                      )}
                      
                      {/* Video Button */}
                      <a
                        href={drink.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white py-2 px-4 rounded-xl text-sm font-medium transition-colors shadow-sm"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z"/>
                        </svg>
                        <span>Watch Video</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Recipes Section */}
        {(filter === 'All' || filter === 'Recipes') && (
          <section>
            <h2 className="text-xl font-serif text-cyra-text dark:text-slate-100 mb-4">Targeted Nutrition</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {remedies.recipes.map(recipe => {
                const phaseConfig = PHASES[recipe.phase] || PHASES.follicular;
                return (
                  <div key={recipe.id} className="bg-cyra-card dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-cyra-muted/10 dark:border-slate-700 relative overflow-hidden">
                    <div className={`absolute top-0 left-0 w-1.5 h-full ${phaseConfig.bgClass}`}></div>
                    <div className="pl-3">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-serif text-lg font-semibold text-cyra-text dark:text-slate-100">{recipe.name}</h3>
                        <span className={`text-[10px] uppercase tracking-widest font-bold ${phaseConfig.textClass} ${phaseConfig.lightBgClass} px-2 py-1 rounded`}>
                          {phaseConfig.name}
                        </span>
                      </div>
                      <span className="inline-block px-2 py-0.5 bg-cyra-bg rounded text-xs text-cyra-muted mb-3 font-medium border border-cyra-muted/20">
                        Focus: {recipe.focus}
                      </span>
                      
                      <div className="text-sm text-cyra-text mb-3">
                        <span className="font-semibold block mb-1">Ingredients:</span>
                        <ul className="list-disc pl-4 text-cyra-muted space-y-0.5 text-xs">
                          {recipe.ingredients.map((ing, i) => <li key={i}>{ing}</li>)}
                        </ul>
                      </div>
                      
                      <div className="mb-3">
                        <span className="font-semibold block mb-1 text-sm text-cyra-text">Method:</span>
                        <p className="text-xs text-cyra-muted bg-cyra-bg/50 p-2 rounded leading-relaxed">{recipe.method}</p>
                      </div>
                      
                      {/* Nutritional Role */}
                      {recipe.nutritionalRole && (
                        <div className="mb-3">
                          <span className="text-xs font-semibold text-cyra-text block mb-1">Why it works:</span>
                          <p className="text-xs text-cyra-muted/80 leading-relaxed">{recipe.nutritionalRole}</p>
                        </div>
                      )}
                      
                      {/* Video Button */}
                      <a
                        href={recipe.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white py-2 px-4 rounded-xl text-sm font-medium transition-colors shadow-sm"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z"/>
                        </svg>
                        <span>Watch Video</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Yoga Section */}
        {(filter === 'All' || filter === 'Yoga') && (
          <section>
            <h2 className="text-xl font-serif text-cyra-text dark:text-slate-100 mb-4">Gentle Movement</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {remedies.yoga.map(pose => {
                const phaseConfig = PHASES[pose.phase] || PHASES.menstrual;
                return (
                  <div key={pose.id} className="bg-cyra-card dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-cyra-muted/10 dark:border-slate-700 flex flex-col justify-between">
                    <div>
                      <span className={`inline-block mb-3 text-[9px] uppercase tracking-widest font-bold ${phaseConfig.textClass} ${phaseConfig.lightBgClass} px-1.5 py-0.5 rounded`}>
                        {phaseConfig.name}
                      </span>
                      <h3 className="font-serif text-sm font-semibold text-cyra-text dark:text-slate-100 leading-snug mb-2">{pose.name}</h3>
                      <p className="text-xs text-cyra-text/70 dark:text-slate-400 mb-3">{pose.benefit}</p>
                    </div>
                    <div className="space-y-2">
                      <div className="text-[10px] text-cyra-muted font-medium bg-cyra-bg p-1.5 rounded text-center">
                        {pose.duration}
                      </div>
                      <a
                        href={pose.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-center space-x-1 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white py-1.5 px-2 rounded-lg text-xs font-medium transition-colors shadow-sm"
                      >
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z"/>
                        </svg>
                        <span>Watch Video</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Gentle Cautions Section */}
        {(filter === 'All' || filter === 'Gentle Cautions') && (
          <section>
            <h2 className="text-xl font-serif text-cyra-text dark:text-slate-100 mb-2">Foods & Drinks to Avoid</h2>
            <p className="text-sm text-cyra-muted dark:text-slate-400 mb-6">
              Certain foods can worsen symptoms during different phases. Here's what to limit or avoid for optimal comfort.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {remedies.avoidances.map(avoidance => {
                const phaseConfig = PHASES[avoidance.phase] || PHASES.menstrual;
                return (
                  <div key={avoidance.id} className="bg-gradient-to-br from-red-50/50 to-orange-50/50 dark:from-red-900/10 dark:to-orange-900/10 rounded-2xl p-5 shadow-sm border border-red-200/30 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1.5 h-full bg-red-500"></div>
                    <div className="pl-3">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-serif text-lg font-semibold text-cyra-text leading-tight">{avoidance.name}</h3>
                        <span className={`text-[10px] uppercase tracking-widest font-bold ${phaseConfig.textClass} ${phaseConfig.lightBgClass} px-2 py-1 rounded shrink-0 ml-2`}>
                          {phaseConfig.name}
                        </span>
                      </div>
                      
                      {/* Category Badge */}
                      <div className="mb-3">
                        <span className="inline-block px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs font-medium">
                          {avoidance.category === 'drinks' ? '🥤 Drinks' : '🍽️ Food'}
                        </span>
                      </div>
                      
                      {/* Reason */}
                      <div className="mb-3">
                        <span className="text-xs font-semibold text-cyra-text block mb-1">Why Avoid:</span>
                        <p className="text-sm text-cyra-text/80">{avoidance.reason}</p>
                      </div>
                      
                      {/* Examples */}
                      <div className="mb-3">
                        <span className="text-xs font-semibold text-cyra-text block mb-1">Examples:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {avoidance.examples.map((example, i) => (
                            <span key={i} className="text-xs bg-white/70 text-cyra-text px-2 py-1 rounded-full border border-red-200/50">
                              {example}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      {/* Impact */}
                      <div className="bg-red-100/50 backdrop-blur-sm p-3 rounded-lg">
                        <span className="text-xs font-semibold text-red-700 block mb-1">⚠️ Impact:</span>
                        <p className="text-xs text-red-600/90 leading-relaxed">{avoidance.impact}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default RemediesFixed;