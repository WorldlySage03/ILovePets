export const ROUTES = {
  home: '/',
  pets: '/pets',
  petDetails: (id) => `/pets/${id}`,
  rescue: '/rescue',
  rescueDetails: (id) => `/rescue/${id}`,
  reportStray: '/report-stray',

  login: '/login',
  register: '/register',
  adminRegister: '/register/admin',
  forgotPassword: '/forgot-password',

  buyer: {
    root: '/buyer',
    favorites: '/buyer/favorites',
    requests: '/buyer/requests',
  },
  seller: {
    root: '/seller',
    listings: '/seller/listings',
    newListing: '/seller/listings/new',
    editListing: (id) => `/seller/listings/${id}/edit`,
    requests: '/seller/requests',
  },
  admin: {
    root: '/admin',
    listings: '/admin/listings',
    users: '/admin/users',
    rescue: '/admin/rescue',
    userReports: '/admin/user-reports',
  },
  account: {
    profile: '/account/profile',
    notifications: '/account/notifications',
    reports: '/account/reports',
  },
  messages: '/messages',
  conversation: (id) => `/messages/${id}`,
};

// Landing page of each role after login.
export function roleHome(role) {
  return ROUTES[role]?.root ?? ROUTES.home;
}
