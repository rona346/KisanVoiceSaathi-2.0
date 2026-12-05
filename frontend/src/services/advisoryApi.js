const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || '').replace(
  /\/+$/,
  ''
);

export const ADVISORY_REQUEST_TIMEOUT_MS = 35000;

async function postJson(path, payload, timeoutMs) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      const timeoutError = new Error('Request timed out');
      timeoutError.code = 'REQUEST_TIMEOUT';
      throw timeoutError;
    }
    throw err;
  } finally {
    clearTimeout(timerId);
  }

  if (!response.ok) {
    let detail = 'Request failed';
    try {
      const errorBody = await response.json();
      if (errorBody?.detail) detail = errorBody.detail;
    } catch {
      // Ignore JSON parse errors on non-JSON error responses.
    }
    throw new Error(detail);
  }
  return response.json();
}

export async function fetchAdvisory({
  question,
  language,
  farmer_context,
  recent_history,
  timeoutMs = ADVISORY_REQUEST_TIMEOUT_MS,
}) {
  const payload = { question, language };
  if (farmer_context && Object.keys(farmer_context).length > 0) {
    payload.farmer_context = farmer_context;
  }
  if (Array.isArray(recent_history) && recent_history.length > 0) {
    payload.recent_history = recent_history;
  }

  return postJson('/api/advisory', payload, timeoutMs);
}

export async function fetchActionWindow({
  action,
  language,
  farmer_context,
  timeoutMs = ADVISORY_REQUEST_TIMEOUT_MS,
}) {
  const payload = { action, language };
  if (farmer_context && Object.keys(farmer_context).length > 0) {
    payload.farmer_context = farmer_context;
  }
  return postJson('/api/action-window', payload, timeoutMs);
}
