// ==========================================================
// Global configuration shared by every page
// ==========================================================

// Point this at your running backend. When the frontend is served BY the
// same Express server (npm start in /backend), leave this as an empty
// string so requests go to the same origin.
const API_BASE_URL = '';

const CATEGORIES = [
  { key: 'Mobiles', label: 'Mobiles', desc: 'New & latest phones', icon: 'phone' },
  { key: 'Cases', label: 'Cases', desc: 'Protective covers', icon: 'case' },
  { key: 'Tempered Glass', label: 'Tempered Glass', desc: 'Screen protection', icon: 'glass' },
  { key: 'UV Tempered Glass', label: 'UV Tempered Glass', desc: 'Full-edge UV glass', icon: 'uv' },
  { key: 'Chargers', label: 'Chargers', desc: 'Fast charging', icon: 'charger' },
  { key: 'Earbuds', label: 'Earbuds', desc: 'Wireless audio', icon: 'earbuds' },
  { key: 'Repairs', label: 'Repairs', desc: 'Expert service', icon: 'repair' },
];

const CATEGORY_ICONS = {
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="7" y="2" width="10" height="20" rx="2.5"/><line x1="11" y1="18" x2="13" y2="18"/></svg>',
  case: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="2.5" width="12" height="19" rx="3"/><circle cx="12" cy="6" r="1"/><rect x="9" y="9" width="6" height="8" rx="1.2"/></svg>',
  glass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="3" width="14" height="18" rx="2.5"/><line x1="8" y1="7" x2="16" y2="7"/><line x1="8" y1="11" x2="16" y2="11"/></svg>',
  uv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="5" x2="12" y2="6.5"/><line x1="12" y1="17.5" x2="12" y2="19"/></svg>',
  charger: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/></svg>',
  earbuds: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="7" cy="9" r="3"/><circle cx="17" cy="9" r="3"/><path d="M7 12v3a3 3 0 0 0 3 3"/><path d="M17 12v3a3 3 0 0 1-3 3"/></svg>',
  repair: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2-2 2.6-2.6Z"/></svg>',
};

const SHOP_INFO = {
  name: 'Patel iPhone Care Kavali',
  phone: '+91 90000 00000',
  whatsapp: '919000000000',
  email: 'patelcarekavali@gmail.com',
  address: 'Main Road, Kavali, Nellore District, Andhra Pradesh, India',
  mapEmbedUrl: 'https://www.google.com/maps?q=Kavali,Andhra+Pradesh&output=embed',
  hours: 'Mon – Sun: 9:30 AM – 9:00 PM',
};
