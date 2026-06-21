const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

/**
 * Send a query to LeXora-AI backend.
 * @param {string} query   - The user's legal question
 * @param {string} provider - 'deepseek' | 'groq'
 * @returns {{ intent: string, response: string, context_used: Array }}
 */
export async function askLeXora(query, provider = 'deepseek') {
  const endpoint = provider === 'groq' ? '/api/ask-groq' : '/api/ask';
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) {
    const err = await res.text().catch(() => 'Unknown error');
    throw new Error(`API ${res.status}: ${err}`);
  }
  return res.json();
}

/**
 * Health check — verify backend is running.
 */
export async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}
