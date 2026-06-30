// Daily messages for each cycle day (1-28)
export const dailyMessages = {
  // Menstrual Phase (Days 1-7)
  1: {
    insight: "Day 1: Your cycle begins. Be gentle with yourself today.",
    mood: "Introspective & Calm",
    energy: "Low - Rest Mode",
    tip: "Stay hydrated and use a heating pad for comfort"
  },
  2: {
    insight: "Day 2: Your body is working hard. Honor the need for rest.",
    mood: "Reflective & Quiet",
    energy: "Low - Recovery Mode",
    tip: "Light stretching can help ease discomfort"
  },
  3: {
    insight: "Day 3: Midway through menstruation. Listen to your body's signals.",
    mood: "Calm & Centered",
    energy: "Low - Restoration",
    tip: "Iron-rich foods support your body right now"
  },
  4: {
    insight: "Day 4: You're moving through this phase beautifully.",
    mood: "Peaceful & Grounded",
    energy: "Low to Moderate",
    tip: "Gentle yoga can help you feel more connected"
  },
  5: {
    insight: "Day 5: Energy is beginning to shift. Notice the subtle changes.",
    mood: "Emerging & Hopeful",
    energy: "Moderate - Awakening",
    tip: "Start planning activities for the week ahead"
  },
  6: {
    insight: "Day 6: The fog is lifting. You're transitioning beautifully.",
    mood: "Optimistic & Clear",
    energy: "Moderate - Rising",
    tip: "This is a good time for self-reflection"
  },
  7: {
    insight: "Day 7: Menstrual phase complete. Feel the renewal beginning.",
    mood: "Refreshed & Ready",
    energy: "Moderate to High",
    tip: "Set intentions for the follicular phase ahead"
  },

  // Follicular Phase (Days 8-14)
  8: {
    insight: "Day 8: Welcome to your follicular phase. Energy is rising!",
    mood: "Motivated & Inspired",
    energy: "High - Building",
    tip: "Great time to start new projects or habits"
  },
  9: {
    insight: "Day 9: Your creativity is flowing. Embrace new ideas.",
    mood: "Creative & Adventurous",
    energy: "High - Expanding",
    tip: "Try something new today - your brain loves novelty now"
  },
  10: {
    insight: "Day 10: Social energy is strong. Connect with others.",
    mood: "Outgoing & Confident",
    energy: "High - Peak Building",
    tip: "Schedule important meetings or social events"
  },
  11: {
    insight: "Day 11: You're in your power. Take on challenges.",
    mood: "Bold & Capable",
    energy: "High - Thriving",
    tip: "Perfect day for workouts and physical activities"
  },
  12: {
    insight: "Day 12: Mental clarity is at its peak. Make important decisions.",
    mood: "Sharp & Decisive",
    energy: "High - Optimal",
    tip: "Tackle complex problems - your brain is firing on all cylinders"
  },
  13: {
    insight: "Day 13: Preparing for ovulation. You're glowing from within.",
    mood: "Radiant & Magnetic",
    energy: "High - Peaking",
    tip: "Your communication skills are excellent right now"
  },
  14: {
    insight: "Day 14: Follicular phase complete. You're at your brightest.",
    mood: "Vibrant & Alive",
    energy: "Peak - Maximum",
    tip: "Celebrate your energy and accomplishments"
  },

  // Ovulation Phase (Days 15-21)
  15: {
    insight: "Day 15: Ovulation begins. You're at your most fertile and vibrant.",
    mood: "Magnetic & Confident",
    energy: "Peak - Maximum Power",
    tip: "Your body language and presence are naturally attractive"
  },
  16: {
    insight: "Day 16: Peak ovulation. Your energy and charisma are unmatched.",
    mood: "Charismatic & Bold",
    energy: "Peak - Unstoppable",
    tip: "Perfect time for presentations or important conversations"
  },
  17: {
    insight: "Day 17: Still riding the ovulation wave. Enjoy this vitality.",
    mood: "Dynamic & Engaging",
    energy: "Peak - Sustained High",
    tip: "Your intuition is especially strong today"
  },
  18: {
    insight: "Day 18: Energy remains high. Make the most of this momentum.",
    mood: "Energetic & Social",
    energy: "High - Sustained",
    tip: "Great day for collaboration and teamwork"
  },
  19: {
    insight: "Day 19: Beginning to transition. Notice the subtle shift.",
    mood: "Balanced & Aware",
    energy: "High to Moderate",
    tip: "Start wrapping up major projects"
  },
  20: {
    insight: "Day 20: Energy is shifting inward. This is natural and good.",
    mood: "Thoughtful & Introspective",
    energy: "Moderate - Transitioning",
    tip: "Begin to prioritize rest and self-care"
  },
  21: {
    insight: "Day 21: Ovulation phase complete. Honor this transition.",
    mood: "Reflective & Calm",
    energy: "Moderate - Settling",
    tip: "Perfect time for planning and organizing"
  },

  // Luteal Phase (Days 22-28)
  22: {
    insight: "Day 22: Welcome to your luteal phase. Turn your focus inward.",
    mood: "Introspective & Focused",
    energy: "Moderate - Inward",
    tip: "Detail-oriented tasks are easier now"
  },
  23: {
    insight: "Day 23: Your body is preparing. Be patient with yourself.",
    mood: "Steady & Methodical",
    energy: "Moderate - Stable",
    tip: "Stick to routines - they feel comforting now"
  },
  24: {
    insight: "Day 24: Sensitivity increases. This is your superpower.",
    mood: "Sensitive & Perceptive",
    energy: "Moderate - Gentle",
    tip: "Trust your heightened intuition"
  },
  25: {
    insight: "Day 25: Energy is winding down. Embrace the slower pace.",
    mood: "Quiet & Contemplative",
    energy: "Moderate to Low",
    tip: "Say no to unnecessary commitments"
  },
  26: {
    insight: "Day 26: PMS may appear. Be extra kind to yourself.",
    mood: "Tender & Vulnerable",
    energy: "Low to Moderate",
    tip: "Magnesium-rich foods can help with mood"
  },
  27: {
    insight: "Day 27: Almost complete. Rest is productive right now.",
    mood: "Inward & Protective",
    energy: "Low - Conserving",
    tip: "Create a cozy, comfortable environment"
  },
  28: {
    insight: "Day 28: Cycle complete. Your body is preparing for renewal.",
    mood: "Anticipatory & Peaceful",
    energy: "Low - Preparing",
    tip: "Prepare for your period with supplies and self-care items"
  }
};

// Get message for specific cycle day
export function getDailyMessage(cycleDay) {
  if (!cycleDay || cycleDay < 1 || cycleDay > 28) {
    return dailyMessages[1]; // Default to day 1
  }
  return dailyMessages[cycleDay];
}

// Get just the insight text
export function getDailyInsight(cycleDay) {
  const message = getDailyMessage(cycleDay);
  return message.insight;
}
