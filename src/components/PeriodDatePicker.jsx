import { useState } from 'react';
import { Calendar, Check, X } from 'lucide-react';
import { PHASES } from '../utils/cycleCalculations';

const PeriodDatePicker = ({ onSave, onCancel, currentDate }) => {
  const [selectedDate, setSelectedDate] = useState(currentDate || '');
  const [selectedPhase, setSelectedPhase] = useState('menstrual');
  const [dayInPhase, setDayInPhase] = useState(1);

  const phases = [
    { id: 'menstrual', ...PHASES.MENSTRUAL },
    { id: 'follicular', ...PHASES.FOLLICULAR },
    { id: 'ovulation', ...PHASES.OVULATION },
    { id: 'luteal', ...PHASES.LUTEAL }
  ];

  const currentPhaseData = phases.find(p => p.id === selectedPhase);
  const phaseDuration = currentPhaseData.endDay - currentPhaseData.startDay + 1;

  const handleSave = () => {
    if (selectedDate && selectedPhase) {
      // Calculate the menstrual period start date based on selected phase, date, and day in phase
      const selected = new Date(selectedDate);
      const phaseData = phases.find(p => p.id === selectedPhase);
      
      // Calculate which cycle day the user is on
      // If they're on day 3 of follicular phase (which starts at day 8), they're on cycle day 10
      const cycleDay = phaseData.startDay + (dayInPhase - 1);
      
      // Subtract (cycleDay - 1) to get back to day 1 (menstrual start)
      const daysToSubtract = cycleDay - 1;
      
      const menstrualStart = new Date(selected);
      menstrualStart.setDate(menstrualStart.getDate() - daysToSubtract);
      
      const menstrualStartString = menstrualStart.toISOString().split('T')[0];
      onSave(menstrualStartString);
    }
  };

  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 ${currentPhaseData.bgClass} rounded-full flex items-center justify-center transition-colors`}>
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-serif font-semibold text-cyra-text">
              Set Cycle Date
            </h2>
          </div>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-cyra-muted/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-cyra-muted" />
          </button>
        </div>

        <p className="text-sm text-cyra-muted mb-6">
          Select today's date, your current phase, and which day of that phase you're on.
        </p>

        <div className="mb-4">
          <label className="block text-sm font-medium text-cyra-text mb-2">
            Select Phase
          </label>
          <div className="grid grid-cols-2 gap-2">
            {phases.map((phase) => (
              <button
                key={phase.id}
                onClick={() => {
                  setSelectedPhase(phase.id);
                  setDayInPhase(1); // Reset to day 1 when phase changes
                }}
                className={`px-4 py-3 rounded-xl font-medium transition-all ${
                  selectedPhase === phase.id
                    ? `${phase.bgClass} text-white shadow-md`
                    : 'bg-cyra-muted/10 text-cyra-text hover:bg-cyra-muted/20'
                }`}
              >
                {phase.name}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-cyra-text mb-2">
            Which day of {currentPhaseData.name} phase?
          </label>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: phaseDuration }, (_, i) => i + 1).map((day) => (
              <button
                key={day}
                onClick={() => setDayInPhase(day)}
                className={`aspect-square rounded-lg font-medium transition-all ${
                  dayInPhase === day
                    ? `${currentPhaseData.bgClass} text-white shadow-md`
                    : 'bg-cyra-muted/10 text-cyra-text hover:bg-cyra-muted/20'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
          <p className="text-xs text-cyra-muted mt-2">
            This will be cycle day {currentPhaseData.startDay + (dayInPhase - 1)}
          </p>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-cyra-text mb-2">
            Today's Date
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            max={today}
            className={`w-full px-4 py-3 border border-cyra-border rounded-xl focus:outline-none focus:ring-2 focus:ring-${selectedPhase} focus:border-transparent text-cyra-text`}
          />
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-3 border border-cyra-border rounded-xl text-cyra-text font-medium hover:bg-cyra-muted/10 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!selectedDate}
            className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 ${currentPhaseData.bgClass} text-white rounded-xl font-medium hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <Check className="w-5 h-5" />
            <span>Save</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PeriodDatePicker;
