const form = document.getElementById('ask-form');
const promptEl = document.getElementById('prompt');
const statusEl = document.getElementById('status');
const respEl = document.getElementById('responseText');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const prompt = promptEl.value.trim();
  if (!prompt) return;

  statusEl.textContent = 'Asking Gemini...';
  respEl.textContent = '';

  try {
    const res = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || 'Request failed');
    respEl.textContent = data.text || '(No text returned)';
    statusEl.textContent = 'Done.';
  } catch (err) {
    statusEl.textContent = 'Error.';
    respEl.textContent = String(err.message || err);
  }
});