// اتصال بخادم Node.js
async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'request_failed'), { data });
  return data;
}

export const api = {
  destinations: () => request('/destinations'),
  deals: () => request('/deals'),
  hotels: () => request('/hotels'),
  activities: () => request('/activities'),
  faqs: () => request('/faqs'),
  search: (body) => request('/search', { method: 'POST', body }),
  // طلب الحجز يُرسل كـ FormData لأنه قد يحتوي على صورة وصل الدفع
  booking: async (formData) => {
    const res = await fetch('/api/booking', { method: 'POST', body: formData });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || 'request_failed'), { data });
    return data;
  },
  contact: (body) => request('/contact', { method: 'POST', body }),
  publicData: () => request('/public'),
  visa: (body) => request('/visa', { method: 'POST', body }),
  review: (body) => request('/reviews', { method: 'POST', body }),
  newsletter: (email, website = '') => request('/newsletter', { method: 'POST', body: { email, website } })
};
