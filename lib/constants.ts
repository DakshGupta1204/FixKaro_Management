export const PRODUCT_CATEGORIES = [
  { value: 'refrigerator', label: 'Refrigerator' },
  { value: 'washing-machine', label: 'Washing Machine' },
  { value: 'air-conditioner', label: 'Air Conditioner' },
  { value: 'microwave', label: 'Microwave' },
  { value: 'dishwasher', label: 'Dishwasher' },
  { value: 'other', label: 'Other' },
];

export const PRODUCT_COMPANIES = [
  'Samsung',
  'LG',
  'Whirlpool',
  'Bosch',
  'Panasonic',
  'Haier',
  'Electrolux',
  'Godrej',
  'IFB',
  'Other',
];

export const USER_ROLES = [
  { value: 'customer', label: 'Customer' },
  { value: 'admin', label: 'Admin' },
  { value: 'oem', label: 'OEM' },
  { value: 'worker', label: 'Service Worker' },
];

export const COMPLAINT_STATUSES = {
  pending: 'Pending Verification',
  verified: 'Verified',
  'assigned-to-oem': 'Assigned to OEM',
  'searching-worker': 'Searching Worker',
  'assigned-to-worker': 'Assigned to Worker',
  'accepted-by-worker': 'Accepted by Worker',
  'in-progress': 'In Progress',
  completed: 'Completed',
  rejected: 'Rejected',
};

export const TIMER_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  CUSTOMER: '/customer',
  ADMIN: '/admin',
  OEM: '/oem',
  WORKER: '/worker',
};
