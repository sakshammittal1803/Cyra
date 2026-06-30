import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { Calendar, Clock, Activity, ChevronRight, Sparkles } from 'lucide-react';

const Onboarding = () => {
  const navigate = useNavigate();
  const { user, updateCycleData } = useUser();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    lastPeriodStart: '',
    cycleLength: 24, // Fixed 24-day cycle
    periodLength: 5,
    symptoms: []
  });

  const symptomOptions = [
    'Cramps', 'Bloating', 'Headache', 'Mood Swings', 
    'Fatigue', 'Breast Tenderness', 'Acne', 'Back Pain',
    'Nausea', 'Food Cravings', 'Anxiety', 'Irritability'
  ];

  const handleSymptomToggle = (symptom) => {
    setFormData(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter(s => s !== symptom)
        : [...prev.symptoms, symptom]
    }));
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleComplete = async () => {
    try {
      console.log('🎯 Completing onboarding with data:', formData);
      
      // Save cycle data
      await updateCycleData({
        lastPeriodStart: formData.lastPeriodStart,
        cycleLength: formData.cycleLength,
        periodLength: formData.periodLength
      });

      console.log('✅ Cycle data saved, waiting for state update...');
      
      // Wait for the state to update
      await new Promise(resolve => setTimeout(resolve, 1000));

      console.log('🏠 Navigating to home...');
      
      // Navigate to home
      navigate('/home', { replace: true });
    } catch (error) {
      console.error('❌ Error completing onboarding:', error);
      // Navigate anyway
      navigate('/home', { replace: true });
    }
  };

  const canProceed = () => {
    if (step === 1) return formData.lastPeriodStart !== '';
    if (step === 2) return formData.cycleLength > 0 && formData.periodLength > 0;
    return true;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center p-4">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-pink-200/30 dark:bg-pink-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-purple-200/30 dark:bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-rose-200/20 dark:bg-rose-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-2xl">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Step {step} of 3</span>
            <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{Math.round((step / 3) * 100)}%</span>
          </div>
          <div className="h-2 bg-white/50 dark:bg-slate-700/50 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-pink-400 to-purple-400 transition-all duration-500 ease-out"
              style={{ width: `${(step / 3) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Main card */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-12 border border-white/60 dark:border-slate-700">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-pink-400 to-purple-400 rounded-full mb-4">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-serif font-bold text-slate-800 dark:text-slate-100 mb-2">
              Welcome to Cyra
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Let's personalize your cycle tracking experience
            </p>
          </div>

          {/* Step 1: Last Period Date */}
          {step === 1 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-pink-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-800">When did your last period start?</h2>
                  <p className="text-sm text-slate-600">This helps us track your cycle accurately</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  First day of your last period
                </label>
                <input
                  type="date"
                  value={formData.lastPeriodStart}
                  onChange={(e) => setFormData({ ...formData, lastPeriodStart: e.target.value })}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all"
                />
              </div>

              <div className="bg-pink-50 border border-pink-200 rounded-xl p-4">
                <p className="text-sm text-pink-800">
                  <strong>Tip:</strong> If you're not sure of the exact date, an approximate date works too!
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Cycle Details */}
          {step === 2 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <Clock className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-800">Tell us about your cycle</h2>
                  <p className="text-sm text-slate-600">Help us understand your unique pattern</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Cycle tracking system
                </label>
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
                  <p className="text-sm text-purple-800 mb-2">
                    <strong>Cyra uses a 24-day cycle system:</strong>
                  </p>
                  <ul className="text-xs text-purple-700 space-y-1 ml-4 list-disc">
                    <li>Menstrual: 7 days</li>
                    <li>Follicular: 7 days</li>
                    <li>Ovulation: 3 days</li>
                    <li>Luteal: 7 days</li>
                  </ul>
                  <p className="text-xs text-purple-700 mt-2">
                    This helps us provide accurate phase-based recommendations!
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Period duration (days of bleeding)
                </label>
                <div className="flex items-center space-x-4">
                  <input
                    type="range"
                    min="2"
                    max="8"
                    value={formData.periodLength}
                    onChange={(e) => setFormData({ ...formData, periodLength: parseInt(e.target.value) })}
                    className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-pink-500"
                  />
                  <div className="w-16 text-center">
                    <span className="text-2xl font-bold text-slate-800">{formData.periodLength}</span>
                    <p className="text-xs text-slate-600">days</p>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mt-2">Typical periods last 2-8 days</p>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
                <p className="text-sm text-purple-800">
                  <strong>Note:</strong> These are averages. Your cycle may vary month to month, and that's normal!
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Symptoms */}
          {step === 3 && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center">
                  <Activity className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-800">Common symptoms you experience</h2>
                  <p className="text-sm text-slate-600">Select all that apply (optional)</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {symptomOptions.map((symptom) => (
                  <button
                    key={symptom}
                    onClick={() => handleSymptomToggle(symptom)}
                    className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      formData.symptoms.includes(symptom)
                        ? 'bg-gradient-to-r from-pink-400 to-purple-400 text-white shadow-md'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-pink-300'
                    }`}
                  >
                    {symptom}
                  </button>
                ))}
              </div>

              <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                <p className="text-sm text-rose-800">
                  <strong>Privacy:</strong> Your data is stored securely and only used to personalize your experience.
                </p>
              </div>
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-200">
            {step > 1 ? (
              <button
                onClick={handleBack}
                className="px-6 py-3 text-slate-600 hover:text-slate-800 font-medium transition-colors"
              >
                Back
              </button>
            ) : (
              <div></div>
            )}

            {step < 3 ? (
              <button
                onClick={handleNext}
                disabled={!canProceed()}
                className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-pink-400 to-purple-400 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>Next</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={handleComplete}
                className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-pink-400 to-purple-400 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all"
              >
                <span>Complete Setup</span>
                <Sparkles className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Skip option */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/home')}
            className="text-sm text-slate-600 hover:text-slate-800 transition-colors"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
