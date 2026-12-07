const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api')
  .trim()
  .replace(/\/+$/, '');

/**
 * Fetch wrapper that attaches the Firebase ID token to every request.
 * Falls back gracefully when no user is signed in.
 */
export async function request(input, options = {}) {
  const url = input.startsWith('http') ? input : `${API_URL}${input}`;
  console.log('[api.request]', options.method || 'GET', url);

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  try {
    const { auth } = await import('./firebase.js');
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      headers.Authorization = `Bearer ${token}`;
    }
  } catch (err) {
    console.warn('[api.request] Could not attach Firebase token:', err.message);
  }

  try {
    const response = await fetch(url, { ...options, headers });
    console.log('[api.response]', response.status, url);

    if (!response.ok) {
      let message = `Request failed (${response.status})`;
      try {
        const errorBody = await response.json();
        message = errorBody.message || message;
        console.error('[api.error]', errorBody);
      } catch {
        // Ignore non-JSON error bodies
      }
      const error = new Error(message);
      error.status = response.status;
      throw error;
    }

    if (response.status === 204) return null;
    return response.json();
  } catch (err) {
    console.error('[api.fetch-error]', url, err.message);
    throw err;
  }
}

export const get = (input, options = {}) => request(input, { ...options, method: 'GET' });
export const post = (input, body, options = {}) =>
  request(input, {
    ...options,
    method: 'POST',
    body: JSON.stringify(body),
  });
export const patch = (input, body, options = {}) =>
  request(input, {
    ...options,
    method: 'PATCH',
    body: JSON.stringify(body),
  });
export const del = (input, options = {}) =>
  request(input, { ...options, method: 'DELETE' });
