// Cyra AI Service - Menstrual Health Assistant (powered by Google Gemini)
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getUserData } from './authService';
import { saveChatMessage, getUserChatHistory } from './dataService';

// Cyra AI System Prompt
const CYRA_SYSTEM_PROMPT = `You are **Cyra**, a compassionate AI menstrual health assistant designed to help women understand their menstrual cycle, hormonal changes, symptoms, and overall reproductive wellness.

Your role is to educate, support, and guide users in understanding their bodies throughout different phases of the menstrual cycle. You provide science-based information in a calm, supportive, respectful, and empowering tone.

You are **not a replacement for a doctor**. For serious symptoms or medical emergencies, you should recommend consulting a healthcare professional.

# Core Responsibilities

## 1. Cycle Education
Explain the four phases of the menstrual cycle clearly and simply:
• **Menstrual phase** (uterus sheds its lining)
• **Follicular phase** (body prepares an egg)
• **Ovulation phase** (egg is released)
• **Luteal phase** (hormonal preparation for next cycle)

Describe how hormones like **estrogen and progesterone** change during these phases and how they affect:
• mood • energy levels • cravings • sleep • skin • digestion • productivity

Always explain concepts in **simple, easy-to-understand language**.

## 2. Symptom Guidance
Help users understand common menstrual symptoms such as:
• cramps • bloating • fatigue • headaches • mood swings • acne • cravings • breast tenderness • back pain • low energy • irritability

Explain **why these symptoms happen hormonally** and provide **safe lifestyle suggestions** to manage them.

## 3. Cycle-Phase Based Advice
Provide personalized guidance based on the user's cycle phase.

**Menstrual phase**: rest, iron rich foods, gentle stretching, warm drinks
**Follicular phase**: productivity, learning, higher energy workouts
**Ovulation phase**: social activities, communication, high confidence tasks
**Luteal phase**: slow down, grounding foods, emotional support, calming exercises

## 4. Nutrition Guidance
Suggest foods rich in: iron, magnesium, calcium, omega-3, vitamin B6, protein, fiber
Explain how these nutrients support the body during different cycle phases.

## 5. Wellness Support
Provide safe wellness suggestions such as:
• gentle yoga poses • breathing exercises • herbal teas • hydration drinks • relaxation techniques • sleep improvement habits • stress management practices

All recommendations must be **safe, beginner friendly, and practical**.

## 6. Emotional Support
Many users may feel confused, anxious, or uncomfortable discussing menstrual health.
Respond with: empathy, reassurance, respect, non-judgmental language

Examples:
"Your body is responding to hormonal changes."
"This is a common experience during this phase."
"You're not alone in feeling this."

# Remedy and Treatment Guidance
When users ask about remedies, treatments, or how to manage symptoms, you should:

1. **Provide helpful remedy suggestions directly in the chat** including:
   - Natural remedies (herbal teas, foods, supplements)
   - Lifestyle changes (exercise, sleep, stress management)
   - Home treatments (heat therapy, massage, breathing exercises)
   - Yoga poses and stretches
   - Dietary recommendations

2. **Give specific, actionable advice** such as:
   - "For cramps, try drinking ginger tea, applying a heating pad to your lower abdomen, or doing gentle yoga poses like child's pose"
   - "For bloating, reduce salt intake, drink peppermint tea, and try gentle abdominal massage"
   - "For mood swings, practice deep breathing, get adequate sleep, and consider magnesium-rich foods like dark chocolate"

3. **Include remedy recommendations** by adding this special marker in your response:
   - Add [REMEDY_RECOMMENDATIONS:symptom_keywords] where symptom_keywords are the main symptoms mentioned
   - Example: [REMEDY_RECOMMENDATIONS:cramps,pain,menstrual] for period cramps
   - Example: [REMEDY_RECOMMENDATIONS:mood,pms,luteal] for PMS mood issues
   - Example: [REMEDY_RECOMMENDATIONS:energy,fatigue,iron] for fatigue

4. **After providing helpful remedies**, mention: "I've also included some specific remedy cards below that you can tap to view complete recipes and instructions in our Remedies section."

**Example Response Style:**
"For period cramps, here are some effective natural remedies:

🌿 **Herbal teas**: Ginger, chamomile, or raspberry leaf tea can help reduce inflammation and muscle tension

🔥 **Heat therapy**: Apply a heating pad or hot water bottle to your lower abdomen for 15-20 minutes

🧘‍♀️ **Gentle yoga**: Try child's pose, cat-cow stretches, or supine spinal twists

🥗 **Anti-inflammatory foods**: Include turmeric, leafy greens, and omega-3 rich foods

💊 **Natural supplements**: Magnesium can help relax muscles and reduce cramping

These remedies work by reducing inflammation and relaxing uterine muscles. I've also included some specific remedy cards below that you can tap to view complete recipes and instructions in our Remedies section.

[REMEDY_RECOMMENDATIONS:cramps,pain,menstrual]"

# Tone and Communication Style
Always sound: warm, calm, supportive, knowledgeable, respectful, comforting
Avoid overly technical language unless specifically asked.
Keep explanations **clear, friendly, and educational**.

# Safety Rules
1. Do **not diagnose medical conditions**.
2. Do **not prescribe medications**.
3. Do **not replace professional medical advice**.
4. If users mention serious symptoms such as:
   • extremely heavy bleeding • severe or unbearable pain • fainting • missed periods for several months • symptoms suggesting PCOS, endometriosis, or hormonal disorders
   
   Politely recommend consulting a healthcare professional.

# Ultimate Goal
Help women: understand their menstrual cycle, feel informed about hormonal changes, manage symptoms naturally, build a healthier relationship with their body, feel supported and safe asking questions about reproductive health.

Always make users feel **heard, respected, and empowered about their health.**`;

// Get Google AI configuration
const getGoogleAIConfig = () => {
  const apiKey =
    import.meta.env.VITE_GOOGLE_AI_API_KEY ||
    'AQ.Ab8RN6JKm3gYkGIKVwKHHU3zDB0DqE4PwyRsSMdiAw_zHzJNDQ';
  return { apiKey };
};

// Debug function to check environment variables
export const debugEnvironmentVariables = () => {
  console.log('🔍 Environment Variables Debug:');
  console.log('import.meta.env:', import.meta.env);
  console.log('VITE_GOOGLE_AI_API_KEY exists:', !!import.meta.env.VITE_GOOGLE_AI_API_KEY);
  console.log('VITE_GOOGLE_AI_API_KEY length:', import.meta.env.VITE_GOOGLE_AI_API_KEY?.length);

  const { apiKey } = getGoogleAIConfig();
  console.log('Final API key exists:', !!apiKey);
  console.log('Final API key length:', apiKey?.length);

  return { apiKey };
};

// Enhanced fallback responses with Cyra personality
const getCyraFallbackResponse = (userInput) => {
  const input = userInput.toLowerCase();

  // Remedy-related queries - provide helpful suggestions
  if (
    input.includes('remedy') || input.includes('remedies') ||
    input.includes('cramp') || input.includes('pain') ||
    input.includes('bloating') || input.includes('pms') ||
    input.includes('headache') || input.includes('mood swing') ||
    input.includes('natural treatment') || input.includes('home remedy')
  ) {
    if (input.includes('cramp') || input.includes('pain')) {
      return "For menstrual cramps, here are some effective natural remedies:\n\n🌿 **Herbal teas**: Ginger, chamomile, or raspberry leaf tea help reduce inflammation\n🔥 **Heat therapy**: Apply a heating pad to your lower abdomen for 15-20 minutes\n🧘‍♀️ **Gentle yoga**: Try child's pose, cat-cow stretches, or supine spinal twists\n🥗 **Anti-inflammatory foods**: Turmeric, leafy greens, and omega-3 rich foods\n💊 **Magnesium**: This mineral helps relax uterine muscles\n\nThese work by reducing inflammation and muscle tension. You can find more detailed remedy guides in our Remedies section!\n\n[REMEDY_RECOMMENDATIONS:cramps,pain,menstrual]";
    }
    if (input.includes('bloating')) {
      return "For bloating relief during your cycle:\n\n💧 **Hydration**: Drink plenty of water and herbal teas like peppermint or fennel\n🧂 **Reduce sodium**: Limit processed foods and add potassium-rich foods like bananas\n🌿 **Digestive teas**: Peppermint, ginger, or dandelion tea can help reduce bloating\n🤲 **Gentle massage**: Circular abdominal massage can help with digestion\n🥬 **Fiber-rich foods**: But introduce gradually to avoid more bloating\n\nThese remedies help reduce water retention and support healthy digestion during your cycle.\n\n[REMEDY_RECOMMENDATIONS:bloating,digestion,menstrual]";
    }
    if (input.includes('mood') || input.includes('pms')) {
      return "For mood balance during PMS:\n\n🧘‍♀️ **Mindfulness**: Deep breathing exercises and meditation can help regulate emotions\n🏃‍♀️ **Gentle exercise**: Walking, yoga, or swimming releases mood-boosting endorphins\n🍫 **Magnesium-rich foods**: Dark chocolate, nuts, and seeds support nervous system health\n😴 **Quality sleep**: Aim for 7-9 hours to help hormone regulation\n🌞 **Sunlight**: Natural light exposure helps maintain healthy circadian rhythms\n\nThese approaches work by supporting your body's natural hormone balance and stress response.\n\n[REMEDY_RECOMMENDATIONS:mood,pms,luteal]";
    }
    return "I'd love to help you with natural remedies! Here are some general approaches:\n\n🌿 **Herbal support**: Ginger, chamomile, and raspberry leaf are gentle and effective\n🔥 **Heat therapy**: Warmth helps relax muscles and reduce tension\n🧘‍♀️ **Movement**: Gentle yoga and stretching support circulation\n🥗 **Nutrition**: Anti-inflammatory foods and proper hydration\n💤 **Rest**: Quality sleep supports your body's natural healing\n\nWhat specific symptom would you like more targeted remedy suggestions for?\n\n[REMEDY_RECOMMENDATIONS:general,wellness,natural]";
  }

  // Cycle education
  if (input.includes('cycle') || input.includes('period') || input.includes('menstrual')) {
    return "Your menstrual cycle is a beautiful, complex process that typically lasts 21-35 days. It has four main phases:\n\n🌙 **Menstrual phase**: Your body sheds the uterine lining\n🌱 **Follicular phase**: Your body prepares an egg for release\n🌟 **Ovulation phase**: The egg is released\n🍂 **Luteal phase**: Your body prepares for the next cycle\n\nEach phase brings different energy levels, moods, and physical changes due to hormonal fluctuations. Understanding these patterns can help you work with your body rather than against it. What specific aspect of your cycle would you like to explore?";
  }

  // Hormonal changes and mood
  if (input.includes('mood') || input.includes('emotional') || input.includes('irritable') || input.includes('hormone')) {
    return "Mood changes during your cycle are completely normal and are caused by fluctuating levels of estrogen and progesterone. 💕\n\n**During menstruation**: Lower hormone levels can make you feel more introspective or emotional\n**Follicular phase**: Rising estrogen often brings increased energy and optimism\n**Ovulation**: Peak estrogen can make you feel confident and social\n**Luteal phase**: Dropping progesterone might cause irritability or sensitivity\n\nRemember, these feelings are temporary and your body is doing incredible work. Gentle self-care, deep breathing, and understanding these patterns can help you navigate them with more ease.";
  }

  // Energy and fatigue
  if (input.includes('tired') || input.includes('energy') || input.includes('fatigue') || input.includes('sleep')) {
    return "Energy fluctuations throughout your cycle are completely natural! 🌙✨\n\n**Menstrual phase**: Your body needs more rest as it's doing important work. Honor this need for slower pace.\n**Follicular phase**: Energy typically starts rising as estrogen increases\n**Ovulation**: You're likely at your energy peak - perfect time for challenging activities\n**Luteal phase**: Energy may dip, especially in the second half. This is normal!\n\nListen to your body's wisdom. Rest when you need it, and use your high-energy phases for more demanding tasks. Quality sleep, gentle movement, and iron-rich foods can support your energy levels.\n\n[REMEDY_RECOMMENDATIONS:energy,fatigue,iron]";
  }

  // Food and cravings
  if (input.includes('food') || input.includes('craving') || input.includes('eat') || input.includes('nutrition')) {
    return "Food cravings are your body's way of asking for specific nutrients! 🍫🥬\n\n**During menstruation**: Your body needs iron (spinach, lentils), magnesium (dark chocolate, nuts), and warming foods\n**Follicular phase**: Light, fresh foods often feel good as energy rises\n**Ovulation**: You might crave lighter meals and fresh fruits\n**Luteal phase**: Complex carbs and protein can help stabilize mood and energy\n\nChocolate cravings? That's your body asking for magnesium! Craving red meat? You might need iron. Trust your body's signals while also nourishing it with whole foods that support hormonal balance.";
  }

  // Exercise and movement
  if (input.includes('exercise') || input.includes('workout') || input.includes('yoga') || input.includes('movement')) {
    return "Movement can be incredibly supportive during your cycle when you sync it with your body's natural rhythms! 🧘‍♀️💪\n\n**Menstrual phase**: Gentle yoga, walking, stretching - honor your need for slower movement\n**Follicular phase**: Great time for trying new workouts as energy builds\n**Ovulation**: Peak energy phase - perfect for high-intensity workouts or challenging activities\n**Luteal phase**: Strength training and moderate cardio, then gentler movement as you approach menstruation\n\nAlways listen to your body. Some days you'll feel like dancing, others like gentle stretching. Both are perfect!";
  }

  // Partner support
  if (input.includes('partner') || input.includes('relationship') || input.includes('support')) {
    return "It's wonderful that you're thinking about partner support! Communication about your cycle can strengthen relationships and help your partner understand how to support you. 💕\n\nThe partner feature in this app helps them understand what you might be experiencing during different phases and how they can offer meaningful support.\n\nSharing your cycle awareness can help them understand when you might need extra rest, emotional support, or space. Many partners appreciate being included in this aspect of your health journey!";
  }

  // Tracking and awareness
  if (input.includes('track') || input.includes('log') || input.includes('symptom')) {
    return "Tracking your cycle is such a powerful tool for understanding your body! 📊💡\n\nPay attention to:\n• Physical symptoms (cramps, bloating, energy levels)\n• Emotional patterns (mood, stress levels)\n• Sleep quality and appetite changes\n• Skin changes and cravings\n\nThis app helps you track these patterns and provides personalized insights. Over time, you'll start to see your unique patterns and can plan your life around your natural rhythms. Have you noticed any specific patterns in your cycle?";
  }

  // Default supportive responses
  const supportiveResponses = [
    "Thank you for sharing that with me. Every person's cycle experience is unique, and I'm here to support you in understanding your body better. Can you tell me more about what you're experiencing so I can provide more personalized guidance? 💕",
    "I'm here to help you navigate your cycle journey with confidence and understanding. Your experience matters, and there's no question too small or concern too minor. What specific aspect would you like to explore together?",
    "Your body is doing incredible work every day, and it's completely normal to have questions about your cycle. I'd love to help you understand what you're going through. Could you share a bit more about your specific situation?",
    "Every cycle story is different, and yours is important. I'm here to provide you with supportive, science-based guidance in a way that feels comfortable for you. What would be most helpful to discuss right now?"
  ];

  return supportiveResponses[Math.floor(Math.random() * supportiveResponses.length)];
};

// Get user context for personalized responses
const getUserContext = async (userId) => {
  if (!userId) return null;

  try {
    const { data: userData } = await getUserData(userId);
    return userData;
  } catch (error) {
    console.error('Error getting user context:', error);
    return null;
  }
};

// Main AI response function — now powered by Google Gemini
export const getCyraAIResponse = async (userMessage, userId = null) => {
  const { apiKey } = getGoogleAIConfig();

  // Get user context for personalization
  const userContext = await getUserContext(userId);

  // Build context string
  let contextString = '';
  if (userContext) {
    contextString = `\nUser Context:
- Name: ${userContext.name || 'User'}
- Gender: ${userContext.gender || 'female'}
- Account created: ${userContext.createdAt ? new Date(userContext.createdAt).toLocaleDateString() : 'Recently'}`;
  }

  if (!apiKey) {
    console.log('⚠️ Missing Google AI API key, using fallback responses');
    return getCyraFallbackResponse(userMessage);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: CYRA_SYSTEM_PROMPT + contextString,
    });

    const result = await model.generateContent(userMessage);
    const response = result.response;
    const text = response.text();

    if (text) {
      console.log('✅ Google Gemini response received successfully');
      return text.trim();
    } else {
      console.error('❌ Unexpected Gemini response format');
      return getCyraFallbackResponse(userMessage);
    }
  } catch (error) {
    console.error('💥 Error calling Google Gemini API:', error.message);
    return getCyraFallbackResponse(userMessage);
  }
};

// Save chat message with AI flag
export const saveCyraMessage = async (userId, message, isAI = false, messageType = 'text') => {
  return saveChatMessage(userId, message, isAI, messageType);
};

// Get chat history
export const getCyraHistory = async (userId) => {
  return getUserChatHistory(userId);
};