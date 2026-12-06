export const CATEGORIES = ['Music', 'Tech', 'Business', 'Sports', 'Arts', 'Food', 'Education', 'Comedy', 'Other'];
export const price = (p) => (p > 0 ? `₹${Number(p).toLocaleString('en-IN')}` : 'Free');
export const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const fmtTime = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
export const toInputDateTime = (d) => new Date(new Date(d).getTime() - new Date(d).getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const HUES = { Music: 330, Tech: 200, Business: 40, Sports: 140, Arts: 280, Food: 20, Education: 170, Comedy: 55, Other: 240 };
export const hue = (c) => HUES[c] ?? 240;
