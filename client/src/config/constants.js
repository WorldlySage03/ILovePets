export const APP_NAME = 'ILovePets';
export const STORAGE_PREFIX = 'ilovepets:v2:';

// ---- Users -------------------------------------------------------------
export const ROLES = { BUYER: 'buyer', SELLER: 'seller', ADMIN: 'admin' };
export const ROLE_LABELS = {
  buyer: 'Adopter / Buyer',
  seller: 'Seller / Shelter',
  admin: 'Admin',
};

// ---- Listings ----------------------------------------------------------
export const LISTING_TYPES = { ADOPTION: 'adoption', SALE: 'sale' };
export const LISTING_TYPE_LABELS = { adoption: 'Adoption', sale: 'For sale' };

// moderationStatus (admin) - maps to isApprovedByAdmin in the database
export const MODERATION = { PENDING: 'pending', APPROVED: 'approved', HIDDEN: 'hidden' };
export const MODERATION_LABELS = {
  pending: 'Awaiting approval',
  approved: 'Approved',
  hidden: 'Hidden',
};

// availability (seller) - maps to status in the database
export const AVAILABILITY = { AVAILABLE: 'available', ADOPTED: 'adopted', SOLD: 'sold' };
export const AVAILABILITY_LABELS = { available: 'Available', adopted: 'Adopted', sold: 'Sold' };

export const SPECIES = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'];
export const GENDERS = ['Male', 'Female'];
export const MEDICAL_TAGS = ['Vaccinated', 'Dewormed', 'Neutered', 'Microchipped', 'Health checked'];

// ---- Requests (Applications) ------------------------------------------
export const REQUEST_TYPES = { ADOPTION: 'adoptionRequest', PURCHASE: 'purchaseRequest' };
export const REQUEST_STATUS = { PENDING: 'pending', APPROVED: 'approved', REJECTED: 'rejected' };
export const REQUEST_STATUS_LABELS = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
};

// ---- Stray reports -----------------------------------------------------
export const STRAY_ANIMALS = ['Dog', 'Cat', 'Bird', 'Other'];
export const REPORT_STATUS = { PENDING: 'pending', IN_PROGRESS: 'in-progress', RESCUED: 'rescued' };
export const REPORT_STATUS_ORDER = ['pending', 'in-progress', 'rescued'];
export const REPORT_STATUS_LABELS = {
  pending: 'Pending',
  'in-progress': 'In progress',
  rescued: 'Rescued',
};

export const URGENCY_LEVELS = [
  { value: 'low', label: 'Low', description: 'The animal looks safe but may need food or shelter.' },
  { value: 'medium', label: 'Medium', description: 'Needs attention soon, for example a weak or lost animal.' },
  { value: 'high', label: 'High', description: 'Injured, trapped or in immediate danger.' },
];
export const URGENCY_LABELS = { low: 'Low urgency', medium: 'Medium urgency', high: 'High urgency' };

// Rescue alerts go to people whose saved location is within this distance of a report.
export const RESCUE_ALERT_RADIUS_KM = 3;

// ---- UI ----------------------------------------------------------------
export const PAGE_SIZE = 9;
export const MAX_PHOTOS = 6;
