// Comprehensive remedy data for AI recommendations
export const remedyDatabase = {
  drinks: [
    // Menstrual Phase Drinks (Days 1-5)
    {
      id: 'd1',
      name: 'Iron Restoration Sesame-Jaggery Drink',
      phase: 'menstrual',
      benefit: 'Replenishes iron, reduces cramps, restores minerals',
      ingredients: ['1 tsp roasted black sesame seeds', '1 cup warm milk/almond milk', '1 tsp jaggery', 'pinch dry ginger powder'],
      keywords: ['cramps', 'iron', 'menstrual', 'pain', 'bleeding', 'fatigue'],
      videoUrl: 'https://www.instagram.com/reel/DUoFkyFkT4e/'
    },
    {
      id: 'd2',
      name: 'Basil Seed Electrolyte Drink',
      phase: 'menstrual',
      benefit: 'Cooling support, replenishes electrolytes',
      ingredients: ['1 tsp soaked basil seeds', '1 glass coconut water', '1 tsp lemon juice', 'pinch pink salt'],
      keywords: ['electrolytes', 'hydration', 'cooling', 'menstrual', 'bloating'],
      videoUrl: 'https://www.instagram.com/reel/DRuGUImgSX_/'
    },
    // Follicular Phase Drinks (Days 6-13)
    {
      id: 'd3',
      name: 'Flaxseed Hormone Balance Smoothie',
      phase: 'follicular',
      benefit: 'Supports rising estrogen and metabolism',
      ingredients: ['1 tbsp flax seeds', '1 banana', '1 cup milk', '1 date', 'pinch cinnamon'],
      keywords: ['hormone', 'estrogen', 'energy', 'metabolism', 'follicular']
    },
    {
      id: 'd4',
      name: 'Flaxseed Lemon Detox Water',
      phase: 'follicular',
      benefit: 'Detoxification and hormone support',
      ingredients: ['1 tsp soaked flax seeds', 'warm water', 'lemon juice', 'honey'],
      keywords: ['detox', 'cleanse', 'hormone', 'follicular', 'energy']
    },
    // Ovulation Phase Drinks (Days 14-16)
    {
      id: 'd5',
      name: 'Pumpkin Seed Yogurt Bowl',
      phase: 'ovulation',
      benefit: 'Antioxidants and reproductive health support',
      ingredients: ['½ cup curd', '1 tbsp pumpkin seeds', 'mango pieces', 'honey'],
      keywords: ['ovulation', 'fertility', 'antioxidants', 'reproductive', 'zinc']
    },
    // Luteal Phase Drinks (Days 17-28)
    {
      id: 'd6',
      name: 'Basil Seed Cocoa Drink',
      phase: 'luteal',
      benefit: 'Reduces mood swings, supports progesterone',
      ingredients: ['basil seeds', 'warm milk', 'cocoa powder', 'honey'],
      keywords: ['mood', 'pms', 'luteal', 'progesterone', 'chocolate', 'cravings']
    }
  ],
  
  recipes: [
    // Menstrual Phase Recipes (Days 1-5)
    {
      id: 'r1',
      name: 'Pumpkin Seed Energy Mix',
      phase: 'menstrual',
      benefit: 'Iron restoration and sustained energy',
      ingredients: ['2 tbsp pumpkin seeds', '1 tbsp crushed peanuts', '1 tbsp grated jaggery', '½ tsp ghee'],
      keywords: ['energy', 'iron', 'menstrual', 'fatigue', 'magnesium'],
      videoUrl: 'https://www.instagram.com/reel/DR8cNKIE5t2/'
    },
    // Follicular Phase Recipes (Days 6-13)
    {
      id: 'r2',
      name: 'Pumpkin Seed Green Chutney',
      phase: 'follicular',
      benefit: 'Hormone balance and detoxification',
      ingredients: ['2 tbsp pumpkin seeds', 'mint leaves', 'coriander leaves', 'lemon juice'],
      keywords: ['hormone', 'detox', 'follicular', 'zinc', 'herbs'],
      videoUrl: 'https://www.youtube.com/watch?v=XmfpHhQx0gQ'
    },
    {
      id: 'r3',
      name: 'Flaxseed Oat Breakfast Bowl',
      phase: 'follicular',
      benefit: 'Stable energy and hormone support',
      ingredients: ['½ cup oats', '1 tbsp flax seeds', 'seasonal fruit', 'honey'],
      keywords: ['breakfast', 'energy', 'hormone', 'fiber', 'follicular'],
      videoUrl: 'https://www.instagram.com/reel/DLIRoR_xwyY/'
    },
    // Ovulation Phase Recipes (Days 14-16)
    {
      id: 'r4',
      name: 'Seed Antioxidant Trail Mix',
      phase: 'ovulation',
      benefit: 'Antioxidants and reproductive health',
      ingredients: ['pumpkin seeds', 'sunflower seeds', 'flax seeds', 'almonds'],
      keywords: ['ovulation', 'antioxidants', 'fertility', 'snack', 'seeds']
    },
    // Luteal Phase Recipes (Days 17-28)
    {
      id: 'r5',
      name: 'Sesame-Flax Hormone Powder',
      phase: 'luteal',
      benefit: 'Progesterone support and PMS relief',
      ingredients: ['sesame seeds', 'flax seeds'],
      keywords: ['pms', 'luteal', 'progesterone', 'mood', 'hormone']
    },
    {
      id: 'r6',
      name: 'Sesame Jaggery Energy Bites',
      phase: 'luteal',
      benefit: 'Reduces PMS fatigue and cravings',
      ingredients: ['sesame seeds', 'jaggery', 'ghee'],
      keywords: ['pms', 'fatigue', 'cravings', 'energy', 'luteal', 'sweet']
    }
  ]
};

// Function to get remedies based on symptoms/keywords
export const getRemediesForSymptoms = (symptoms, phase = null) => {
  const allRemedies = [...remedyDatabase.drinks, ...remedyDatabase.recipes];
  const symptomWords = symptoms.toLowerCase().split(' ');
  
  const matchedRemedies = allRemedies.filter(remedy => {
    // Check if any symptom word matches remedy keywords
    const hasSymptomMatch = symptomWords.some(word => 
      remedy.keywords.some(keyword => 
        keyword.includes(word) || word.includes(keyword)
      )
    );
    
    // If phase is specified, prioritize remedies for that phase
    const phaseMatch = phase ? remedy.phase === phase : true;
    
    return hasSymptomMatch && phaseMatch;
  });
  
  // Sort by relevance (phase match first, then by keyword matches)
  return matchedRemedies.sort((a, b) => {
    if (phase) {
      if (a.phase === phase && b.phase !== phase) return -1;
      if (b.phase === phase && a.phase !== phase) return 1;
    }
    return 0;
  }).slice(0, 3); // Return top 3 matches
};

// Function to get remedies for specific phase
export const getRemediesForPhase = (phase, limit = 3) => {
  const allRemedies = [...remedyDatabase.drinks, ...remedyDatabase.recipes];
  return allRemedies.filter(remedy => remedy.phase === phase).slice(0, limit);
};

// Function to get random remedies
export const getRandomRemedies = (limit = 3) => {
  const allRemedies = [...remedyDatabase.drinks, ...remedyDatabase.recipes];
  const shuffled = allRemedies.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, limit);
};