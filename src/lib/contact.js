export function getContactEndpoint() {
  if (typeof window === 'undefined') return '';
  if (window.location.protocol === 'file:') return '';
  const configured = import.meta.env.VITE_CONTACT_ENDPOINT;
  if (configured) return new URL(configured, document.baseURI).href;
  const local = ['localhost', '127.0.0.1', '[::1]', '::1'].includes(window.location.hostname);
  return import.meta.env.PROD && !local ? new URL('./api/contact.php', document.baseURI).href : '';
}

export async function sendInquiry(endpoint, data) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data), signal: controller.signal, credentials: 'same-origin',
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.ok !== true) throw new Error('The inquiry could not be sent. Please try again or download your brief below.');
    return result;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('The server took too long to respond. Please try again or download your brief below.');
    throw error;
  } finally { clearTimeout(timeout); }
}
