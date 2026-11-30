const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || '').replace(
  /\/+$/,
  ''
);

export async function fetchAdvisory({
  question,
  language,
  farmer_context,
  recent_history,
}) {
  const payload = { question, language };
  if (farmer_context && Object.keys(farmer_context).length > 0) {
    payload.farmer_context = farmer_context;
  }
  if (Array.isArray(recent_history) && recent_history.length > 0) {
    payload.recent_history = recent_history;
  }

  const response = await fetch(`${API_BASE_URL}/api/advisory`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let detail = 'Request failed';
    try {
      const errorBody = await response.json();
      if (errorBody?.detail) {
        detail = errorBody.detail;
      }
    } catch {
      // Ignore JSON parse errors on non-JSON error responses
    }
    throw new Error(detail);
  }

  return response.json();
}
