import { buildPresetLocation } from './locations.js';

const daysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString();

const defaults = { status: 'active', alertsEnabled: true };

// Mock user table. Passwords are not checked in the demo (Firebase Auth replaces this).
export const seedUsers = [
  {
    ...defaults,
    id: 'u-buyer',
    name: 'Rafi Ahmed',
    email: 'buyer@ilovepets.bd',
    phone: '01711000001',
    role: 'buyer',
    location: buildPresetLocation('Chattogram', 'GEC Circle'),
    createdAt: daysAgo(60),
  },
  {
    ...defaults,
    id: 'u-seller',
    name: 'Paws Care Shelter',
    email: 'seller@ilovepets.bd',
    phone: '01711000002',
    role: 'seller',
    location: buildPresetLocation('Chattogram', 'Agrabad'),
    createdAt: daysAgo(90),
  },
  {
    ...defaults,
    id: 'u-seller2',
    name: 'Nusrat Jahan',
    email: 'nusrat@example.com',
    phone: '01711000004',
    role: 'seller',
    location: buildPresetLocation('Dhaka', 'Dhanmondi'),
    createdAt: daysAgo(75),
  },
  {
    ...defaults,
    id: 'u-seller3',
    name: 'Port City Pets',
    email: 'portcity@example.com',
    phone: '01711000005',
    role: 'seller',
    location: buildPresetLocation('Chattogram', 'Halishahar'),
    createdAt: daysAgo(40),
  },
  {
    ...defaults,
    id: 'u-admin',
    name: 'ILovePets Admin',
    email: 'admin@ilovepets.bd',
    phone: '01711000009',
    role: 'admin',
    location: null,
    createdAt: daysAgo(120),
  },
  {
    ...defaults,
    id: 'u-imran',
    name: 'Imran Hossain',
    email: 'imran@example.com',
    phone: '01811000011',
    role: 'buyer',
    location: buildPresetLocation('Chattogram', 'Muradpur'),
    createdAt: daysAgo(30),
  },
  {
    ...defaults,
    id: 'u-tania',
    name: 'Tania Akter',
    email: 'tania@example.com',
    phone: '01811000012',
    role: 'buyer',
    location: buildPresetLocation('Chattogram', 'Khulshi'),
    createdAt: daysAgo(22),
  },
  {
    ...defaults,
    id: 'u-sabbir',
    name: 'Sabbir Rahman',
    email: 'sabbir@example.com',
    phone: '01811000013',
    role: 'buyer',
    location: buildPresetLocation('Dhaka', 'Dhanmondi'),
    createdAt: daysAgo(18),
  },
  {
    ...defaults,
    id: 'u-farhana',
    name: 'Farhana Islam',
    email: 'farhana@example.com',
    phone: '01811000014',
    role: 'buyer',
    location: buildPresetLocation('Chattogram', 'Halishahar'),
    createdAt: daysAgo(10),
  },
  {
    ...defaults,
    id: 'u-karim',
    name: 'Karim Uddin',
    email: 'karim@example.com',
    phone: '01811000015',
    role: 'buyer',
    alertsEnabled: false,
    location: buildPresetLocation('Chattogram', 'GEC Circle'),
    createdAt: daysAgo(5),
  },
];

// One-click logins shown on the login page.
export const DEMO_ACCOUNTS = [
  { role: 'buyer', label: 'Adopter / Buyer', email: 'buyer@ilovepets.bd' },
  { role: 'seller', label: 'Seller / Shelter', email: 'seller@ilovepets.bd' },
  { role: 'admin', label: 'Admin', email: 'admin@ilovepets.bd' },
];
