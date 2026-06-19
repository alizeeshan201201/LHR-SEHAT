import { PREDICT_ENDPOINT } from '../config/api';

/**
 * Sends symptoms to the XGBoost Flask API and returns the prediction result.
 @param {string[]} symptoms
 * @param {number} topK
 */
export async function predictDisease(symptoms, topK = 3) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s

  try {
    const response = await fetch(PREDICT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symptoms, top_k: topK }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error || 'Prediction request failed.');
    }
    return data;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Is the Flask server running on port 8000?');
    }
    throw new Error(err.message || 'Could not connect to prediction server.');
  }
}