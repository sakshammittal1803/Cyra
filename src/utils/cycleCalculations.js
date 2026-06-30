// Base phase definitions (without fixed day ranges)
export const PHASE_DEFINITIONS = {
  MENSTRUAL: {
    id: 'menstrual',
    name: 'Menstrual',
    description: 'Rest and restore your energy',
    mood: 'Reflective',
    energy: 'Low',
    colorHex: '#B83A3A',
    bgClass: 'bg-cyra-menstrual',
    textClass: 'text-cyra-menstrual',
    lightBgClass: 'bg-cyra-menstrualLight',
    borderClass: 'border-cyra-menstrual',
    ringClass: 'ring-cyra-menstrual'
  },
  FOLLICULAR: {
    id: 'follicular',
    name: 'Follicular',
    description: 'Energy rising, new beginnings',
    mood: 'Optimistic',
    energy: 'Rising',
    colorHex: '#D4845A',
    bgClass: 'bg-cyra-follicular',
    textClass: 'text-cyra-follicular',
    lightBgClass: 'bg-cyra-follicularLight',
    borderClass: 'border-cyra-follicular',
    ringClass: 'ring-cyra-follicular'
  },
  OVULATION: {
    id: 'ovulation',
    name: 'Ovulation',
    description: 'Peak energy and confidence',
    mood: 'Confident',
    energy: 'High',
    colorHex: '#FFB6C1',
    bgClass: 'bg-cyra-ovulation',
    textClass: 'text-cyra-ovulation',
    lightBgClass: 'bg-cyra-ovulationLight',
    borderClass: 'border-cyra-ovulation',
    ringClass: 'ring-cyra-ovulation'
  },
  LUTEAL: {
    id: 'luteal',
    name: 'Luteal',
    description: 'Winding down, self-care time',
    mood: 'Introspective',
    energy: 'Moderate',
    colorHex: '#7A5FA0',
    bgClass: 'bg-cyra-luteal',
    textClass: 'text-cyra-luteal',
    lightBgClass: 'bg-cyra-lutealLight',
    borderClass: 'border-cyra-luteal',
    ringClass: 'ring-cyra-luteal'
  }
};

// Default cycle length (24 days)
export const CYCLE_LENGTH = 24;

// Calculate phase ranges based on cycle length and period length
export function calculatePhaseRanges(cycleLength = CYCLE_LENGTH, periodLength = 5) {
  // Menstrual phase = period length
  const menstrualEnd = periodLength;
  
  // Calculate remaining days after period
  const remainingDays = cycleLength - periodLength;
  
  // Distribute remaining days: Follicular (40%), Ovulation (15%), Luteal (45%)
  const follicularLength = Math.round(remainingDays * 0.40);
  const ovulationLength = Math.max(2, Math.round(remainingDays * 0.15)); // At least 2 days
  const lutealLength = remainingDays - follicularLength - ovulationLength;
  
  const follicularEnd = menstrualEnd + follicularLength;
  const ovulationEnd = follicularEnd + ovulationLength;
  const lutealEnd = cycleLength;
  
  return {
    MENSTRUAL: {
      ...PHASE_DEFINITIONS.MENSTRUAL,
      startDay: 1,
      endDay: menstrualEnd
    },
    FOLLICULAR: {
      ...PHASE_DEFINITIONS.FOLLICULAR,
      startDay: menstrualEnd + 1,
      endDay: follicularEnd
    },
    OVULATION: {
      ...PHASE_DEFINITIONS.OVULATION,
      startDay: follicularEnd + 1,
      endDay: ovulationEnd
    },
    LUTEAL: {
      ...PHASE_DEFINITIONS.LUTEAL,
      startDay: ovulationEnd + 1,
      endDay: lutealEnd
    }
  };
}

// Legacy PHASES export for backward compatibility (uses default values)
export const PHASES = calculatePhaseRanges(CYCLE_LENGTH, 5);

export function getPhaseByDay(dayNumber, cycleLength = CYCLE_LENGTH, periodLength = 5) {
  // Calculate cycle day (1-based, wraps around cycle length)
  const cycleDay = ((dayNumber - 1) % cycleLength) + 1;
  
  // Get phase ranges based on user's cycle
  const phases = calculatePhaseRanges(cycleLength, periodLength);
  
  if (cycleDay >= phases.MENSTRUAL.startDay && cycleDay <= phases.MENSTRUAL.endDay) {
    return phases.MENSTRUAL;
  }
  if (cycleDay >= phases.FOLLICULAR.startDay && cycleDay <= phases.FOLLICULAR.endDay) {
    return phases.FOLLICULAR;
  }
  if (cycleDay >= phases.OVULATION.startDay && cycleDay <= phases.OVULATION.endDay) {
    return phases.OVULATION;
  }
  // Remaining days are luteal
  return phases.LUTEAL;
}

// Calculate cycle day for any given date (used by calendar)
export function getCycleDayForDate(date, lastPeriodStart, cycleLength = CYCLE_LENGTH) {
  if (!lastPeriodStart) {
    return null;
  }
  
  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);
  
  const lastPeriod = new Date(lastPeriodStart);
  lastPeriod.setHours(0, 0, 0, 0);
  
  // Calculate days difference
  const diffTime = targetDate.getTime() - lastPeriod.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  // Handle dates before period start
  if (diffDays < 0) {
    const daysFromPrevCycle = cycleLength + (diffDays % cycleLength);
    return daysFromPrevCycle === 0 ? cycleLength : daysFromPrevCycle;
  }
  
  // Calculate cycle day (1-based, wraps around cycle length)
  const cycleDay = (diffDays % cycleLength) + 1;
  
  return cycleDay;
}

// Calculate current cycle day based on last period start date
export function getCurrentCycleDay(lastPeriodStart, cycleLength = CYCLE_LENGTH) {
  if (!lastPeriodStart) {
    // If no last period date, return a default day in follicular phase
    return 8;
  }
  
  return getCycleDayForDate(new Date(), lastPeriodStart, cycleLength);
}

// Calculate day number within the current phase (e.g., Day 3 of Ovulation)
export function getCurrentPhaseDay(lastPeriodStart, cycleLength = CYCLE_LENGTH, periodLength = 5) {
  if (!lastPeriodStart) {
    return 1;
  }
  
  // Get the overall cycle day
  const cycleDay = getCurrentCycleDay(lastPeriodStart, cycleLength);
  
  // Get the current phase
  const phase = getPhaseByDay(cycleDay, cycleLength, periodLength);
  
  // Calculate which day within this phase
  const phaseDay = cycleDay - phase.startDay + 1;
  
  return phaseDay;
}

// Get current phase based on last period start date
export function getCurrentPhase(lastPeriodStart, cycleLength = CYCLE_LENGTH, periodLength = 5) {
  const cycleDay = getCurrentCycleDay(lastPeriodStart, cycleLength);
  return getPhaseByDay(cycleDay, cycleLength, periodLength);
}

// Calculate days until next phase
export function getDaysUntilNextPhase(lastPeriodStart, cycleLength = CYCLE_LENGTH, periodLength = 5) {
  const cycleDay = getCurrentCycleDay(lastPeriodStart, cycleLength);
  const currentPhase = getPhaseByDay(cycleDay, cycleLength, periodLength);
  
  // Get all phases with current cycle settings
  const phases = calculatePhaseRanges(cycleLength, periodLength);
  const phaseArray = [phases.MENSTRUAL, phases.FOLLICULAR, phases.OVULATION, phases.LUTEAL];
  
  // Find the next phase
  const currentIndex = phaseArray.findIndex(p => p.id === currentPhase.id);
  const nextPhase = phaseArray[(currentIndex + 1) % phaseArray.length];
  
  // Calculate days until next phase
  if (cycleDay <= currentPhase.endDay) {
    return currentPhase.endDay - cycleDay + 1;
  }
  
  // If we're past the current phase end (shouldn't happen), calculate to next phase start
  let daysUntil = nextPhase.startDay - cycleDay;
  if (daysUntil < 0) {
    daysUntil += cycleLength;
  }
  
  return daysUntil;
}

// Simple lunar mock generator
export function getLunarPhase(date) {
  const LUNAR_MONTH = 29.530588853;
  const NEW_MOON_REF = new Date(Date.UTC(2000, 0, 6, 12, 24, 1)).getTime();
  
  const diffTime = date.getTime() - NEW_MOON_REF;
  const diffDays = diffTime / (1000 * 60 * 60 * 24);
  let age = diffDays % LUNAR_MONTH;
  if (age < 0) age += LUNAR_MONTH;
  
  const phasePercent = age / LUNAR_MONTH;
  
  if (phasePercent < 0.05 || phasePercent > 0.95) return { icon: '🌑', name: 'New Moon' };
  if (phasePercent < 0.22) return { icon: '🌒', name: 'Waxing Crescent' };
  if (phasePercent < 0.28) return { icon: '🌓', name: 'First Quarter' };
  if (phasePercent < 0.45) return { icon: '🌔', name: 'Waxing Gibbous' };
  if (phasePercent < 0.55) return { icon: '🌕', name: 'Full Moon' };
  if (phasePercent < 0.72) return { icon: '🌖', name: 'Waning Gibbous' };
  if (phasePercent < 0.78) return { icon: '🌗', name: 'Last Quarter' };
  return { icon: '🌘', name: 'Waning Crescent' };
}
