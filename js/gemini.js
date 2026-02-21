

const GEMINI_API_KEY = 'AIzaSyDkI6gG8arNOgDYM7-kaOGwi_twIu8hR88';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent';

window.isUserLoggedIn = function () {
  return !!(localStorage.getItem('authToken') && localStorage.getItem('userData'));
};

/**
 * Derives season from a month number (1-12).
 * @param {number} month
 * @returns {string}
 */
function deriveSeason(month) {
  month = parseInt(month, 10);
  if (month >= 3 && month <= 6) return 'Summer';
  if (month >= 7 && month <= 9) return 'Monsoon';
  return 'Winter';
}
window.deriveSeason = deriveSeason;

/**
 * Generates a full structured trip plan using the Gemini AI.
 * @param {string} destination
 * @param {number|string} days
 * @param {string} budget      — "Low" | "Medium" | "Luxury"
 * @param {string[]} interests — e.g. ["culture","food","adventure"]
 * @param {string} weather     — "Sunny" | "Rainy" | "Mixed"
 * @param {string} season      — "Summer" | "Monsoon" | "Winter"
 * @returns {Promise<Object>} Parsed JSON trip plan
 */
async function generateTripPlan(destination, days, budget, interests, weather = 'Mixed', season = 'Winter') {
  const interestsStr = (interests && interests.length > 0)
    ? interests.join(', ')
    : 'general sightseeing';

  
  const weatherGuidance = weather === 'Sunny'
    ? 'Prioritize outdoor attractions, parks, beaches, open-air markets, and scenic viewpoints.'
    : weather === 'Rainy'
      ? 'Prioritize indoor activities: museums, art galleries, cafes, shopping malls, indoor experiences, and covered heritage sites.'
      : 'Mix outdoor and indoor activities, planning indoor fallbacks for the afternoon.';

  const prompt = `You are an expert Indian travel planner with 15 years of experience planning trips across India and internationally.

Generate a complete, realistic travel plan in STRICT JSON format only.

TRIP DETAILS:
- Destination: ${destination}
- Number of Days: ${days}
- Budget Level: ${budget} (Low = budget traveller, Medium = comfortable, Luxury = premium)
- Interests: ${interestsStr}
- Weather Condition: ${weather}
- Season: ${season}

PLANNING RULES:
1. All prices MUST be in Indian Rupees (₹). Use only the ₹ symbol. Never use $ or USD.
2. ${weatherGuidance}
3. The trip is planned in ${season} season. Adjust hotel rates, crowd levels, and activity recommendations accordingly.
4. Minimize travel distance within each day — group nearby attractions together.
5. Do NOT repeat the same attraction on different days.
6. Hotel prices must be realistic for ${budget} budget in ${destination}.
7. Provide exactly ${days} days in the itinerary.
8. The field "budget_inr_numeric" must be a plain integer (no commas, no text, no ₹ symbol) representing estimated total trip cost.

HOTEL RULES:
- Include exactly 3 hotels: one Budget, one Mid-Range, one Luxury.
- Each hotel must have a realistic rating (1.0-5.0) and proximityScore (1-5, where 5 = very central).
- "price_per_night" must be formatted as "₹X,XXX" (e.g. "₹2,500").

Return ONLY this JSON structure, no markdown, no explanation, no extra text:

{
  "destination": "",
  "best_area_to_stay": "",
  "season": "${season}",
  "weather_condition": "${weather}",
  "budget_inr_numeric": 0,
  "estimated_total_cost": "₹0",
  "hotels": [
    {
      "category": "Budget",
      "name": "",
      "price_per_night": "₹0",
      "area": "",
      "reason": "",
      "rating": 0.0,
      "proximityScore": 3
    },
    {
      "category": "Mid-Range",
      "name": "",
      "price_per_night": "₹0",
      "area": "",
      "reason": "",
      "rating": 0.0,
      "proximityScore": 3
    },
    {
      "category": "Luxury",
      "name": "",
      "price_per_night": "₹0",
      "area": "",
      "reason": "",
      "rating": 0.0,
      "proximityScore": 4
    }
  ],
  "itinerary": [
    {
      "day": 1,
      "morning": "",
      "afternoon": "",
      "evening": "",
      "restaurant": ""
    }
  ],
  "transport_tips": "",
  "safety_tips": ""
}

CRITICAL: Return ONLY valid JSON. No markdown fences. No backticks. No extra text before or after.`;

  console.log('[Gemini] Sending request:', destination, days, 'days,', budget, '|', weather, '|', season);

  const requestBody = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 8192
    }
  };

  let response;
  try {
    response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });
  } catch (networkErr) {
    console.error('[Gemini] Network error:', networkErr);
    throw new Error('Network error: Could not reach Gemini API. Make sure you are running via http:// (Live Server), not file://.');
  }

  if (!response.ok) {
    let errText = '';
    try { errText = await response.text(); } catch (_) { }
    console.error('[Gemini] API error:', response.status, errText);
    if (response.status === 403) throw new Error('Gemini API: Invalid or unauthorized API key.');
    if (response.status === 429) throw new Error('Gemini API: Rate limit hit. Please wait and try again.');
    if (response.status === 404) throw new Error('Gemini API: Model not found. The model name may be unavailable in your region.');
    throw new Error(`Gemini API error (${response.status}). Please try again.`);
  }

  let data;
  try { data = await response.json(); }
  catch (e) { throw new Error('Unexpected response format from Gemini.'); }

  const candidate = data?.candidates?.[0];
  if (!candidate) {
    const blockReason = data?.promptFeedback?.blockReason;
    if (blockReason) throw new Error(`Gemini blocked the request: ${blockReason}.`);
    throw new Error('Gemini returned no candidates. Please try again.');
  }

  if (candidate.finishReason && !['STOP', 'MAX_TOKENS'].includes(candidate.finishReason)) {
    if (candidate.finishReason === 'SAFETY')
      throw new Error('Gemini flagged this content. Try a different destination.');
  }

  const rawText = candidate?.content?.parts?.[0]?.text;
  if (!rawText || rawText.trim() === '') throw new Error('Empty response from Gemini. Please try again.');

  console.log('[Gemini] Response received, length:', rawText.length);
  return parseGeminiJSON(rawText);
}


async function regenerateSingleDay(destination, dayNum, totalDays, budget, interests, weather, season, existingItinerary) {
  const existingDays = existingItinerary
    .filter(d => d.day !== dayNum)
    .map(d => `Day ${d.day}: Morning: ${d.morning} | Afternoon: ${d.afternoon} | Evening: ${d.evening}`)
    .join('\n');

  const prompt = `You are an expert Indian travel planner.

Regenerate ONLY Day ${dayNum} of a ${totalDays}-day trip to ${destination}.

Context:
- Budget: ${budget}
- Interests: ${interests.join(', ') || 'general sightseeing'}
- Weather: ${weather}
- Season: ${season}

Already planned days (do NOT repeat these attractions):
${existingDays}

Return ONLY a JSON object for Day ${dayNum} in this exact format (no markdown, no extra text):

{
  "day": ${dayNum},
  "morning": "",
  "afternoon": "",
  "evening": "",
  "restaurant": ""
}`;

  const requestBody = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.8, maxOutputTokens: 1024 }
  };

  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) throw new Error(`Gemini error (${response.status}) regenerating day.`);
  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error('Empty response regenerating day.');
  return parseGeminiJSON(rawText);
}


function parseGeminiJSON(text) {
  try { return JSON.parse(text.trim()); } catch (_) { }

  
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) {
    try { return JSON.parse(fenceMatch[1].trim()); } catch (_) { }
  }

  
  const braceStart = text.indexOf('{');
  const braceEnd = text.lastIndexOf('}');
  if (braceStart !== -1 && braceEnd > braceStart) {
    try { return JSON.parse(text.slice(braceStart, braceEnd + 1)); }
    catch (e) { console.error('[Gemini] JSON parse failed:', e.message); }
  }

  console.error('[Gemini] Raw text preview:', text.substring(0, 400));
  throw new Error('Could not parse Gemini response. Please try regenerating.');
}


window.generateTripPlan = generateTripPlan;
window.regenerateSingleDay = regenerateSingleDay;
