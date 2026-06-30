export const partnerInsights = {
  menstrual: {
    symptoms: ["Cramps", "Fatigue", "Low mood", "Bloating"],
    supportTips: [
      "Bring her a warm drink (methi water or ginger tea)",
      "Don't plan demanding activities today",
      "Offer a heating pad for her lower back",
      "Don't take quietness personally — it's hormonal, not interpersonal"
    ]
  },
  follicular: {
    symptoms: ["Rising energy", "Creativity", "Optimism"],
    supportTips: [
      "Great time to plan active dates or outings",
      "Engage in brain-storming or future planning together",
      "She might enjoy social gatherings more right now"
    ]
  },
  ovulation: {
    symptoms: ["High energy", "Confidence", "Sociable"],
    supportTips: [
      "Acknowledge her glow and confidence",
      "Perfect time for celebrations or big physical activities",
      "Support her if she is over-committing her energy"
    ]
  },
  luteal: {
    symptoms: ["Brain fog", "Cravings", "Decreasing energy", "Sensitive"],
    supportTips: [
      "Patience is key; her energy is turning inward",
      "Offer her magnesium-rich snacks or chocolate",
      "Take on a few extra household chores if possible",
      "Give her space to rest without feeling guilty"
    ]
  }
};

export const remedies = {
  drinks: [
    { id: 'd1', name: 'Fenugreek (Methi) Water', phase: 'menstrual', benefit: 'Reduces menstrual cramps and bloating', prep: 'Soak 1 tsp seeds overnight. Drink water warm in the morning.' },
    { id: 'd2', name: 'Ajwain + Ginger Decoction', phase: 'menstrual', benefit: 'Relieves pelvic pain and aids digestion', prep: 'Boil 1/2 tsp ajwain and crushed ginger in water for 5 mins.' },
    { id: 'd3', name: 'Turmeric Milk', phase: 'menstrual', benefit: 'Anti-inflammatory, promotes restful sleep', prep: 'Warm milk with a pinch of turmeric, black pepper, and honey.' },
    { id: 'd4', name: 'Jeera (Cumin) Water', phase: 'follicular', benefit: 'Aids metabolism and iron absorption', prep: 'Soak 1 tsp jeera overnight or boil briefly. Drink warm.' },
    { id: 'd5', name: 'Spearmint Tea', phase: 'follicular', benefit: 'Balances androgens, great for PCOS', prep: 'Steep 1 tea bag or fresh leaves in hot water for 5 mins.' },
    { id: 'd6', name: 'Coconut Water', phase: 'ovulation', benefit: 'Hydrating, replenishes electrolytes naturally', prep: 'Drink fresh, ideally in the morning.' },
    { id: 'd7', name: 'Rose Water + Basil Seed', phase: 'ovulation', benefit: 'Cooling for the body, high in fiber', prep: 'Soak 1 tsp basil seeds for 15 mins. Add to water with a splash of food-grade rose water.' },
    { id: 'd8', name: 'Cacao Drink', phase: 'luteal', benefit: 'Magnesium boost to fight PMS and cravings', prep: 'Mix 1 tbsp raw cacao powder with warm almond milk and a date.' },
    { id: 'd9', name: 'Chamomile Tea', phase: 'luteal', benefit: 'Calms the nervous system and anxiety', prep: 'Steep for 5 mins before bed.' }
  ],
  recipes: [
    { 
      id: 'r1', name: 'Pumpkin & Flaxseed Laddus', phase: 'follicular', focus: 'Pumpkin & Flax', 
      ingredients: ['1 cup roasted pumpkin seeds', '1/2 cup roasted flaxseeds', '1 cup soft dates', 'Pinch cardamom'],
      method: 'Blend seeds to a coarse powder. Blend in dates until a dough forms. Roll into small balls.',
      nutrition: 'High in zinc and omega-3' 
    },
    { 
      id: 'r2', name: 'Soaked Munakka Bowl', phase: 'menstrual', focus: 'Munakka', 
      ingredients: ['5-6 Munakka (large raisins)', 'Small pinch saffron', 'Warm water'],
      method: 'Soak munakka overnight. Next morning, eat the raisins and drink the water.',
      nutrition: 'Rich in iron and relieves constipation' 
    },
    { 
      id: 'r3', name: 'Date & Sesame Energy Balls', phase: 'luteal', focus: 'Sesame & Sunflower', 
      ingredients: ['1/2 cup roasted sesame seeds', '1/2 cup sunflower seeds', '1 cup dates', '1 tbsp tahini'],
      method: 'Blend all ingredients in a food processor. Roll into bite-sized balls.',
      nutrition: 'High in Vitamin E and Calcium' 
    }
  ],
  yoga: [
    { id: 'y1', name: 'Child\'s Pose (Balasana)', phase: 'menstrual', benefit: 'Decompresses lower back, relaxes uterus', duration: 'Hold for 1–3 minutes' },
    { id: 'y2', name: 'Butterfly Pose (Baddha Konasana)', phase: 'menstrual', benefit: 'Opens hips, improves pelvic circulation', duration: 'Hold for 1–2 minutes' },
    { id: 'y3', name: 'Supine Twist (Supta Matsyendrasana)', phase: 'menstrual', benefit: 'Gentle digestive and cramp relief', duration: 'Hold 1 min per side' },
    { id: 'y4', name: 'Legs Up the Wall (Viparita Karani)', phase: 'luteal', benefit: 'Reduces bloating, fatigue, and swelling', duration: 'Hold for 3–5 minutes' },
    { id: 'y5', name: 'Cat-Cow Pose (Marjaryasana)', phase: 'follicular', benefit: 'Warms up the spine, builds gentle energy', duration: 'Flow for 1 minute' }
  ]
};

export const energyInsights = {
  menstrual: "Your body is in reset mode. Don't fight the fatigue — lean into rest.",
  follicular: "Your energy is slowly rising. A good time to start new projects.",
  ovulation: "Peak communication and physical energy. You are glowing.",
  luteal: "Your focus is turning inward. Honor your boundaries and slow down."
};
