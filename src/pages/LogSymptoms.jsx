import { useState, useEffect } from 'react';
import { ArrowLeft, Save, Plus, TrendingUp, Info } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getPhaseByDay } from '../utils/cycleCalculations';
import { useUser } from '../context/UserContext';
import { logSymptoms, getSymptomsByDate } from '../services/dataService';

const LogSymptoms = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useUser();
  const [selectedSymptoms, setSelectedSymptoms] = useState({});
  const [notes, setNotes] = useState('');
  const [showWeightChart, setShowWeightChart] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Get selected date from navigation state or use today
  const selectedDate = location.state?.selectedDate || new Date().toISOString().split('T')[0];
  const cycleDay = location.state?.cycleDay || 3;

  // Load existing symptoms for the selected date
  useEffect(() => {
    const loadSymptoms = async () => {
      if (!user.uid) {
        setIsLoading(false);
        return;
      }

      try {
        const { symptoms, error } = await getSymptomsByDate(user.uid, selectedDate);
        
        if (!error && symptoms) {
          // Populate form with existing data
          setSelectedSymptoms({
            feelings: symptoms.feelings || [],
            mood: symptoms.mood || [],
            symptoms: symptoms.physicalSymptoms || [],
            emotions: symptoms.emotions || [],
            flow: symptoms.menstrualFlow || [],
            activity: symptoms.activities || [],
            water: symptoms.waterIntake || [],
            weight: symptoms.weight || '',
            discharge: symptoms.discharge || [],
            digestion: symptoms.digestion || [],
            sex: symptoms.sexDrive || [],
            medicine: symptoms.medicine || [],
            other: symptoms.other || [],
            ovulation: symptoms.ovulationTest || [],
            pregnancy: symptoms.pregnancyTest || [],
            temperature: symptoms.temperature || ''
          });
          setNotes(symptoms.notes || '');
        }
      } catch (error) {
        console.error('Error loading symptoms:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSymptoms();
  }, [user.uid, selectedDate]);

  // Redirect males away from this page
  useEffect(() => {
    if (!user.isLoading && user.gender === 'male') {
      navigate('/partner');
    }
  }, [user.isLoading, user.gender, navigate]);

  // Don't render anything while loading or if male
  if (user.isLoading || user.gender === 'male') {
    return null;
  }

  // Show loading spinner while fetching symptoms
  if (isLoading) {
    return (
      <div className="min-h-screen bg-cyra-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyra-ovulation mx-auto mb-4"></div>
          <p className="text-cyra-muted">Loading symptoms...</p>
        </div>
      </div>
    );
  }

  // Get current cycle phase for contextual suggestions using user's cycle parameters
  const currentPhase = getPhaseByDay(cycleDay, user.cycleLength, user.periodLength);

  // Phase-specific common symptoms
  const phaseSymptoms = {
    menstrual: {
      common: ['Cramps', 'Heavy flow', 'Fatigue', 'Backache', 'Headache', 'Irritated', 'Sad', 'Anxiety', 'Low energy', '2L'],
      description: 'Common during menstruation - stay hydrated to help with cramps'
    },
    follicular: {
      common: ['Energetic', 'Happy', 'Confident', 'Light walk', 'Clear skin', 'Clear & stretchy', 'Focused', 'Normal', '2.5L'],
      description: 'Typical for follicular phase - good time for increased activity'
    },
    ovulation: {
      common: ['Horny', 'Confident', 'Energetic', 'Egg white', 'Positive', 'Peak fertility', 'Sexy', 'Ovulation pain', '3L'],
      description: 'Common around ovulation - peak energy and fertility'
    },
    luteal: {
      common: ['Breast tenderness', 'Bloating', 'Cravings', 'Mood swings', 'Irritability', 'Tired', 'Emotional', 'Insomnia', '2.5L'],
      description: 'Typical for luteal phase - extra hydration helps with bloating'
    }
  };

  // Mock weight data for chart
  const weightData = [
    { date: '2024-01-01', weight: 65 },
    { date: '2024-01-15', weight: 64.5 },
    { date: '2024-02-01', weight: 65.2 },
    { date: '2024-02-15', weight: 64.8 },
    { date: '2024-03-01', weight: 65.1 },
    { date: '2024-03-13', weight: 64.9 }
  ];

  const symptomCategories = [
    // Left column - longer categories
    {
      id: 'mood',
      title: 'Mood',
      icon: '🎭',
      color: 'bg-purple-500',
      lightColor: 'bg-purple-50',
      textColor: 'text-purple-700',
      borderColor: 'border-purple-200',
      options: ['Calm', 'Happy', 'Energetic', 'Frisky', 'Mood swings', 'Irritated', 'Sad', 'Anxious', 'Depressed', 'Feeling guilty', 'Obsessive thoughts', 'Low energy', 'Apathetic', 'Confused', 'Very self-critical', 'Normal', 'Sleepy', 'Confident', 'Surprised', 'Worried', 'Stunned', 'Focused', 'Accomplished', 'Smug', 'Indifferent', 'Sexy', 'Assertive', 'Impatient', 'Exhausted', 'Emotional', 'Pensive', 'Weird', 'Excited', 'Hopeful', 'Horny', 'Peaceful', 'Playful', 'Proud', 'Relaxed', 'Satisfied', 'Silly', 'Hyped', 'Jealous', 'Tense', 'Frustrated', 'Angry', 'Grumpy', 'Cranky', 'Disappointed', 'Tormented', 'Insecure', 'Bored', 'Lonely', 'Panicky', 'Stressed', 'Ashamed', 'Ill'] // 57 options
    },
    {
      id: 'symptoms',
      title: 'Physical Symptoms',
      icon: '🤕',
      color: 'bg-rose-500',
      lightColor: 'bg-rose-50',
      textColor: 'text-rose-700',
      borderColor: 'border-rose-200',
      options: ['Headache', 'Migraine', 'Backache', 'Acne', 'Cramps', 'Cravings', 'Insomnia', 'Abdominal pain', 'Fatigue', 'Vaginal itching', 'Vaginal dryness', 'Dizziness', 'Clear skin', 'Chills', 'Hectic fever', 'Body aches', 'Breast sensitivity', 'Breast tenderness', 'Itchiness', 'Muscle pain', 'Neck pain', 'Shoulder pain', 'Skin rash', 'Night sweats', 'Hot flashes', 'Ovulation pain', 'Bleeding', 'Breast texture changes', 'Poor sleep', 'Spotting', 'Heavy flow'] // 31 options
    },
    {
      id: 'discharge',
      title: 'Vaginal Discharge',
      icon: '💫',
      color: 'bg-cyan-500',
      lightColor: 'bg-cyan-50',
      textColor: 'text-cyan-700',
      borderColor: 'border-cyan-200',
      options: ['None', 'Dry', 'Sticky', 'Creamy', 'Watery', 'Egg white', 'Clear & stretchy', 'Thick white', 'Yellow/green', 'Brown', 'Unusual smell'] // 11 options
    },
    {
      id: 'digestion',
      title: 'Digestion & Stool',
      icon: '🍃',
      color: 'bg-lime-500',
      lightColor: 'bg-lime-50',
      textColor: 'text-lime-700',
      borderColor: 'border-lime-200',
      options: ['Normal', 'Constipated', 'Loose', 'Diarrhea', 'Bloated', 'Gassy', 'Nauseous', 'Stomach pain', 'Good appetite', 'Poor appetite', 'Heartburn'] // 11 options
    },
    {
      id: 'activity',
      title: 'Physical Activity',
      icon: '🏃‍♀️',
      color: 'bg-green-500',
      lightColor: 'bg-green-50',
      textColor: 'text-green-700',
      borderColor: 'border-green-200',
      options: ['None', 'Light walk', 'Yoga', 'Running', 'Gym workout', 'Swimming', 'Dancing', 'Cycling', 'Sports', 'Stretching'] // 10 options
    },
    {
      id: 'sex',
      title: 'Sex & Sex Drive',
      icon: '💕',
      color: 'bg-rose-500',
      lightColor: 'bg-rose-50',
      textColor: 'text-rose-700',
      borderColor: 'border-rose-200',
      options: ['High libido', 'Medium libido', 'Low libido', 'No interest', 'Had sex', 'Orgasm', 'Pain during sex', 'Vaginal dryness', 'Satisfied', 'Aroused easily'] // 10 options
    },
    {
      id: 'water',
      title: 'Water Intake',
      icon: '💧',
      color: 'bg-blue-500',
      lightColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200',
      options: ['0.5L', '1L', '1.5L', '2L', '2.5L', '3L', '3.5L', '4L+'] // 8 options
    },
    {
      id: 'weight',
      title: 'Weight',
      icon: '⚖️',
      color: 'bg-teal-500',
      lightColor: 'bg-teal-50',
      textColor: 'text-teal-700',
      borderColor: 'border-teal-200',
      hasChart: true,
      inputType: 'number',
      unit: 'kg' // Input field
    },
    // Right column - shorter categories
    {
      id: 'feelings',
      title: 'Feelings',
      icon: '😊',
      color: 'bg-pink-500',
      lightColor: 'bg-pink-50',
      textColor: 'text-pink-700',
      borderColor: 'border-pink-200',
      options: ['Happy', 'Content', 'Excited', 'Calm', 'Peaceful', 'Confident', 'Energetic', 'Optimistic', 'Grateful', 'Loved'] // 10 options
    },
    {
      id: 'medicine',
      title: 'Medicine Taken',
      icon: '💊',
      color: 'bg-orange-500',
      lightColor: 'bg-orange-50',
      textColor: 'text-orange-700',
      borderColor: 'border-orange-200',
      options: ['Pain relief', 'Birth control pill', 'Vitamins', 'Iron supplements', 'Magnesium', 'Probiotics', 'Antibiotics', 'Allergy medicine', 'Hormonal medication', 'Herbal remedy'] // 10 options
    },
    {
      id: 'other',
      title: 'Other Activities',
      icon: '✨',
      color: 'bg-slate-500',
      lightColor: 'bg-slate-50',
      textColor: 'text-slate-700',
      borderColor: 'border-slate-200',
      options: ['Work', 'Study', 'Social time', 'Me time', 'Meditation', 'Reading', 'Cooking', 'Shopping', 'Travel', 'Rest'] // 10 options
    },
    {
      id: 'flow',
      title: 'Menstrual Flow',
      icon: '🩸',
      color: 'bg-red-500',
      lightColor: 'bg-red-50',
      textColor: 'text-red-700',
      borderColor: 'border-red-200',
      options: ['None', 'Spotting', 'Light', 'Medium', 'Heavy', 'Very Heavy', 'Clots', 'Brown discharge'] // 8 options
    },
    {
      id: 'emotions',
      title: 'Emotions',
      icon: '💭',
      color: 'bg-indigo-500',
      lightColor: 'bg-indigo-50',
      textColor: 'text-indigo-700',
      borderColor: 'border-indigo-200',
      options: ['Anxiety', 'Confusion', 'Irritability', 'Moodiness', 'Stress', 'Tension', 'Hard to focus'] // 7 options
    },
    {
      id: 'ovulation',
      title: 'Ovulation Test',
      icon: '🥚',
      color: 'bg-yellow-500',
      lightColor: 'bg-yellow-50',
      textColor: 'text-yellow-700',
      borderColor: 'border-yellow-200',
      options: ['Not taken', 'Negative', 'Positive', 'Peak fertility', 'High fertility', 'Low fertility', 'LH surge detected'] // 7 options
    },
    {
      id: 'pregnancy',
      title: 'Pregnancy Test',
      icon: '🤰',
      color: 'bg-emerald-500',
      lightColor: 'bg-emerald-50',
      textColor: 'text-emerald-700',
      borderColor: 'border-emerald-200',
      options: ['Not taken', 'Negative', 'Positive', 'Unclear result', 'Faint line'] // 5 options
    },
    {
      id: 'temperature',
      title: 'Basal Body Temperature',
      icon: '🌡️',
      color: 'bg-amber-500',
      lightColor: 'bg-amber-50',
      textColor: 'text-amber-700',
      borderColor: 'border-amber-200',
      inputType: 'number',
      unit: '°C',
      step: '0.1' // Input field
    }
  ];

  const handleSymptomSelect = (categoryId, option) => {
    setSelectedSymptoms(prev => ({
      ...prev,
      [categoryId]: prev[categoryId]?.includes(option) 
        ? prev[categoryId].filter(item => item !== option)
        : [...(prev[categoryId] || []), option]
    }));
  };

  const handleInputChange = (categoryId, value) => {
    setSelectedSymptoms(prev => ({
      ...prev,
      [categoryId]: value
    }));
  };

  const handleSave = async () => {
    if (!user.uid) {
      alert('Please log in to save symptoms');
      return;
    }

    setIsSaving(true);
    
    try {
      console.log('💾 Saving symptoms for date:', selectedDate);
      console.log('👤 User ID:', user.uid);
      
      // Prepare symptoms data for Firebase
      const symptomsData = {
        date: selectedDate, // Use the selected date from calendar
        feelings: selectedSymptoms.feelings || [],
        mood: selectedSymptoms.mood || [],
        physicalSymptoms: selectedSymptoms.symptoms || [],
        emotions: selectedSymptoms.emotions || [],
        menstrualFlow: selectedSymptoms.flow || [],
        activities: selectedSymptoms.activity || [],
        waterIntake: selectedSymptoms.water || [],
        weight: selectedSymptoms.weight || null,
        discharge: selectedSymptoms.discharge || [],
        digestion: selectedSymptoms.digestion || [],
        sexDrive: selectedSymptoms.sex || [],
        medicine: selectedSymptoms.medicine || [],
        other: selectedSymptoms.other || [],
        pregnancyTest: selectedSymptoms.pregnancy || [],
        ovulationTest: selectedSymptoms.ovulation || [],
        temperature: selectedSymptoms.temperature || null,
        notes: notes
      };

      console.log('📝 Symptoms data:', symptomsData);

      const { id, error } = await logSymptoms(user.uid, symptomsData);
      
      if (error) {
        console.error('❌ Error saving symptoms:', error);
        alert('Failed to save symptoms. Please try again.');
      } else {
        console.log('✅ Symptoms saved successfully with ID:', id);
        alert('Symptoms logged successfully!');
        navigate('/calendar');
      }
    } catch (error) {
      console.error('❌ Unexpected error saving symptoms:', error);
      alert('An unexpected error occurred. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const WeightChart = () => (
    <div className="mt-4 p-4 bg-white rounded-lg border border-teal-200">
      <h4 className="font-semibold text-teal-700 mb-3">Weight Trend</h4>
      <div className="space-y-2">
        {weightData.map((entry, index) => (
          <div key={index} className="flex justify-between items-center text-sm">
            <span className="text-gray-600">{new Date(entry.date).toLocaleDateString()}</span>
            <span className="font-medium text-teal-700">{entry.weight} kg</span>
          </div>
        ))}
      </div>
      <div className="mt-3 text-xs text-gray-500">
        Latest: {weightData[weightData.length - 1].weight} kg
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cyra-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyra-ovulation mx-auto mb-4"></div>
          <p className="text-cyra-muted">Loading symptoms...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cyra-bg dark:bg-slate-900 pb-32 md:pb-12 transition-colors duration-300">
      {/* Header */}
      <div className="bg-cyra-card dark:bg-slate-800 border-b border-cyra-muted/10 dark:border-slate-700 px-6 py-4 shadow-sm sticky top-0 z-10 transition-colors duration-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/home')}
              className="p-2 text-cyra-muted hover:text-cyra-text transition-colors rounded-full hover:bg-cyra-muted/10"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-serif font-semibold text-cyra-text">Log Symptoms</h1>
              <p className="text-xs text-cyra-muted">
                {new Date(selectedDate).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
          </div>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className={`flex items-center space-x-2 bg-cyra-ovulation text-white px-4 py-2 rounded-xl hover:bg-cyra-ovulation/90 transition-colors ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <Save className="w-4 h-4" />
            <span className="text-sm font-medium">{isSaving ? 'Saving...' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6 max-w-4xl mx-auto">
        {/* Phase-specific suggestions */}
        <div className={`${currentPhase.lightBgClass} rounded-2xl p-4 mb-6 border ${currentPhase.textClass.replace('text-', 'border-').replace('-700', '-200')}`}>
          <div className="flex items-center space-x-3 mb-2">
            <Info className={`w-5 h-5 ${currentPhase.textClass}`} />
            <h3 className={`font-serif font-semibold ${currentPhase.textClass}`}>
              {currentPhase.name} Phase - Day {cycleDay}
            </h3>
          </div>
          <p className={`text-sm ${currentPhase.textColor || currentPhase.textClass} mb-3`}>
            {phaseSymptoms[currentPhase.id]?.description}
          </p>
          <div className="flex flex-wrap gap-2">
            {phaseSymptoms[currentPhase.id]?.common.map((symptom) => (
              <span
                key={symptom}
                className={`px-3 py-1 ${currentPhase.bgClass} text-white text-xs font-medium rounded-full`}
              >
                {symptom}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {symptomCategories.map((category) => (
            <div
              key={category.id}
              className={`${category.lightColor} rounded-3xl p-6 border ${category.borderColor} shadow-sm`}
            >
              {/* Category Header */}
              <div className="flex items-center space-x-3 mb-4">
                <div className={`w-10 h-10 ${category.color} rounded-full flex items-center justify-center text-white text-lg`}>
                  {category.icon}
                </div>
                <div className="flex-1">
                  <h3 className={`font-serif font-semibold ${category.textColor}`}>
                    {category.title}
                  </h3>
                </div>
                {category.hasChart && (
                  <button
                    onClick={() => setShowWeightChart(!showWeightChart)}
                    className={`p-2 ${category.color} text-white rounded-lg hover:opacity-90 transition-opacity`}
                  >
                    <TrendingUp className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Input Type - Number */}
              {category.inputType === 'number' && (
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      step={category.step || '1'}
                      placeholder={`Enter ${category.title.toLowerCase()}`}
                      value={selectedSymptoms[category.id] || ''}
                      onChange={(e) => handleInputChange(category.id, e.target.value)}
                      className={`flex-1 px-3 py-2 bg-white border ${category.borderColor} rounded-lg focus:outline-none focus:ring-2 focus:ring-${category.color.split('-')[1]}-500/50 transition-colors`}
                    />
                    {category.unit && (
                      <span className={`text-sm font-medium ${category.textColor}`}>
                        {category.unit}
                      </span>
                    )}
                  </div>
                  {category.hasChart && showWeightChart && <WeightChart />}
                </div>
              )}

              {/* Multiple Choice Options */}
              {category.options && (
                <div className="grid grid-cols-2 gap-2">
                  {category.options.map((option) => {
                    const isSelected = selectedSymptoms[category.id]?.includes(option);
                    return (
                      <button
                        key={option}
                        onClick={() => handleSymptomSelect(category.id, option)}
                        className={`p-3 rounded-xl text-sm font-medium transition-all ${
                          isSelected
                            ? `${category.color} text-white shadow-sm`
                            : `bg-white ${category.textColor} border ${category.borderColor} hover:${category.lightColor}`
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Notes Section */}
        <div className="mt-6 bg-cyra-card rounded-3xl p-6 border border-cyra-muted/10 shadow-sm">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-cyra-text rounded-full flex items-center justify-center text-white text-lg">
              📝
            </div>
            <h3 className="font-serif font-semibold text-cyra-text">Additional Notes</h3>
          </div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any extra feelings, symptoms, or observations..."
            className="w-full px-4 py-3 bg-cyra-bg border border-cyra-muted/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyra-ovulation/50 focus:border-cyra-ovulation transition-colors resize-none"
            rows={4}
          />
        </div>

        {/* Summary */}
        {Object.keys(selectedSymptoms).length > 0 && (
          <div className="mt-6 bg-cyra-ovulationLight rounded-3xl p-6 border border-cyra-ovulation/20">
            <h3 className="font-serif font-semibold text-cyra-ovulation mb-3">Today's Summary</h3>
            <div className="space-y-2 text-sm">
              {Object.entries(selectedSymptoms).map(([categoryId, value]) => {
                const category = symptomCategories.find(c => c.id === categoryId);
                if (!value || (Array.isArray(value) && value.length === 0)) return null;
                
                return (
                  <div key={categoryId} className="flex items-start space-x-2">
                    <span className="text-cyra-ovulation font-medium">{category.title}:</span>
                    <span className="text-cyra-text">
                      {Array.isArray(value) ? value.join(', ') : `${value} ${category.unit || ''}`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LogSymptoms;