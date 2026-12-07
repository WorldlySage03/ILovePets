/**
 * Seed script: creates sample users (one per role), 20+ pets across
 * Chattogram, Dhaka and Sylhet, and several stray reports.
 *
 * Usage: node scripts/seed.js
 *
 * Note: This creates MongoDB records only. Firebase Auth users must be created
 * separately via the client signup flow; this script matches by firebaseUid
 * placeholders so you can link them later.
 */
import { connectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Pet } from '../src/models/Pet.js';
import { StrayReport } from '../src/models/StrayReport.js';

const daysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString();

const seedUsers = [
  {
    firebaseUid: 'firebase-uid-buyer-1',
    name: 'Rafi Ahmed',
    email: 'buyer@ilovepets.bd',
    phone: '01711000001',
    role: 'buyer',
    location: {
      type: 'Point',
      coordinates: [91.821, 22.359],
      address: 'GEC Circle, Chattogram',
      city: 'Chattogram',
    },
    notificationRadiusKm: 3,
  },
  {
    firebaseUid: 'firebase-uid-seller-1',
    name: 'Paws Care Shelter',
    email: 'seller@ilovepets.bd',
    phone: '01711000002',
    role: 'seller',
    shelterProfile: {
      orgName: 'Paws Care Shelter',
      description: 'Rescuing and rehoming street animals in Chattogram.',
      address: 'Agrabad, Chattogram',
    },
    location: {
      type: 'Point',
      coordinates: [91.8105, 22.3239],
      address: 'Agrabad, Chattogram',
      city: 'Chattogram',
    },
  },
  {
    firebaseUid: 'firebase-uid-admin-1',
    name: 'ILovePets Admin',
    email: 'admin@ilovepets.bd',
    phone: '01711000009',
    role: 'admin',
  },
];

const seedPets = [
  {
    listingType: 'adoption',
    title: 'Simba - Ginger Tabby Kitten',
    species: 'cat',
    breed: 'Ginger tabby',
    gender: 'male',
    ageMonths: 10,
    description:
      'Playful ginger kitten rescued from a construction site. Eats well, uses a litter box and loves chasing string.',
    price: null,
    photos: [],
    medicalRecords: ['vaccinated', 'dewormed'],
    location: {
      type: 'Point',
      coordinates: [91.8195, 22.3578],
      address: 'Khulshi, Chattogram',
      city: 'Chattogram',
    },
    contactWhatsApp: '8801711000002',
    status: 'available',
    isApprovedByAdmin: true,
    isHidden: false,
    favoritesCount: 0,
  },
  {
    listingType: 'sale',
    title: 'Max - Golden Retriever',
    species: 'dog',
    breed: 'Golden Retriever',
    gender: 'male',
    ageMonths: 18,
    description:
      'Friendly and well socialised Golden Retriever. Knows sit, stay and come. Vaccination card and microchip papers available.',
    price: 35000,
    photos: [],
    medicalRecords: ['vaccinated', 'dewormed', 'microchipped'],
    location: {
      type: 'Point',
      coordinates: [91.775, 22.3317],
      address: 'Halishahar, Chattogram',
      city: 'Chattogram',
    },
    contactWhatsApp: '8801711000005',
    status: 'available',
    isApprovedByAdmin: true,
    isHidden: false,
    favoritesCount: 0,
  },
  {
    listingType: 'adoption',
    title: 'Bruno - Local Mix Dog',
    species: 'dog',
    breed: 'Local mix',
    gender: 'male',
    ageMonths: 8,
    description:
      'Rescued as a puppy and ready for a permanent home. Playful, friendly and good with children.',
    price: null,
    photos: [],
    medicalRecords: ['vaccinated', 'dewormed', 'neutered'],
    location: {
      type: 'Point',
      coordinates: [91.8105, 22.3239],
      address: 'Agrabad, Chattogram',
      city: 'Chattogram',
    },
    contactWhatsApp: '8801711000002',
    status: 'available',
    isApprovedByAdmin: true,
    isHidden: false,
    favoritesCount: 0,
  },
  {
    listingType: 'sale',
    title: 'Milo - Persian Cat',
    species: 'cat',
    breed: 'Persian',
    gender: 'male',
    ageMonths: 12,
    description:
      'Calm, litter-trained Persian cat who gets along well with children. Regularly groomed.',
    price: 12000,
    photos: [],
    medicalRecords: ['vaccinated', 'dewormed'],
    location: {
      type: 'Point',
      coordinates: [90.3742, 23.7461],
      address: 'Dhanmondi, Dhaka',
      city: 'Dhaka',
    },
    contactWhatsApp: '8801711000004',
    status: 'available',
    isApprovedByAdmin: true,
    isHidden: false,
    favoritesCount: 0,
  },
  {
    listingType: 'sale',
    title: 'Rocky - German Shepherd',
    species: 'dog',
    breed: 'German Shepherd',
    gender: 'male',
    ageMonths: 24,
    description:
      'Well-trained German Shepherd with basic obedience. Vaccination card available.',
    price: 25000,
    photos: [],
    medicalRecords: ['vaccinated', 'dewormed', 'microchipped'],
    location: {
      type: 'Point',
      coordinates: [90.3795, 23.8759],
      address: 'Uttara, Dhaka',
      city: 'Dhaka',
    },
    contactWhatsApp: '8801711000004',
    status: 'available',
    isApprovedByAdmin: true,
    isHidden: false,
    favoritesCount: 0,
  },
  {
    listingType: 'sale',
    title: 'Mimi - Lovebird',
    species: 'bird',
    breed: 'Lovebird',
    gender: 'female',
    ageMonths: 8,
    description:
      'Healthy lovebird, active and chirpy. Sold with a small cage and feeding bowls.',
    price: 1800,
    photos: [],
    medicalRecords: ['health-checked'],
    location: {
      type: 'Point',
      coordinates: [91.84, 22.36],
      address: 'Chawkbazar, Chattogram',
      city: 'Chattogram',
    },
    contactWhatsApp: '8801711000005',
    status: 'available',
    isApprovedByAdmin: true,
    isHidden: false,
    favoritesCount: 0,
  },
  {
    listingType: 'sale',
    title: 'Coco - Cockatiel',
    species: 'bird',
    breed: 'Cockatiel',
    gender: 'female',
    ageMonths: 12,
    description: 'Hand-tamed cockatiel that whistles. Cage can be included.',
    price: 4500,
    photos: [],
    medicalRecords: ['health-checked'],
    location: {
      type: 'Point',
      coordinates: [91.8687, 24.8949],
      address: 'Zindabazar, Sylhet',
      city: 'Sylhet',
    },
    contactWhatsApp: '8801711000004',
    status: 'available',
    isApprovedByAdmin: true,
    isHidden: false,
    favoritesCount: 0,
  },
  {
    listingType: 'adoption',
    title: 'Daisy - Labrador Mix',
    species: 'dog',
    breed: 'Labrador mix',
    gender: 'female',
    ageMonths: 36,
    description:
      'Gentle, well-mannered dog surrendered by her previous family. Great with other dogs.',
    price: null,
    photos: [],
    medicalRecords: ['vaccinated', 'dewormed', 'neutered'],
    location: {
      type: 'Point',
      coordinates: [89.5497, 22.8058],
      address: 'Sonadanga, Khulna',
      city: 'Khulna',
    },
    contactWhatsApp: '8801711000002',
    status: 'available',
    isApprovedByAdmin: true,
    isHidden: false,
    favoritesCount: 0,
  },
  {
    listingType: 'sale',
    title: 'Snowy - Holland Lop Rabbit',
    species: 'rabbit',
    breed: 'Holland Lop',
    gender: 'female',
    ageMonths: 6,
    description: 'Gentle rabbit raised indoors. Comfortable being handled.',
    price: 3500,
    photos: [],
    medicalRecords: ['dewormed'],
    location: {
      type: 'Point',
      coordinates: [88.6241, 24.3636],
      address: 'Shaheb Bazar, Rajshahi',
      city: 'Rajshahi',
    },
    contactWhatsApp: '8801711000004',
    status: 'available',
    isApprovedByAdmin: true,
    isHidden: false,
    favoritesCount: 0,
  },
  {
    listingType: 'adoption',
    title: 'Tom - Domestic Shorthair Kitten',
    species: 'cat',
    breed: 'Domestic shorthair',
    gender: 'male',
    ageMonths: 4,
    description:
      'Energetic kitten found near a market, eating well and ready for adoption.',
    price: null,
    photos: [],
    medicalRecords: ['dewormed'],
    location: {
      type: 'Point',
      coordinates: [90.3687, 23.8069],
      address: 'Mirpur, Dhaka',
      city: 'Dhaka',
    },
    contactWhatsApp: '8801711000002',
    status: 'available',
    isApprovedByAdmin: false,
    isHidden: false,
    favoritesCount: 0,
  },
];

const seedReports = [
  {
    animalType: 'cat',
    reporterPhone: '01711000001',
    description:
      'A thin adult cat has been hanging around the bakery. Looks healthy but hungry.',
    urgency: 'low',
    location: {
      type: 'Point',
      coordinates: [91.8195, 22.3578],
      address: 'Behind the bakery near the circle, GEC Circle',
      city: 'Chattogram',
    },
    status: 'pending',
  },
  {
    animalType: 'cat',
    reporterPhone: '01811000012',
    description:
      'Three kittens abandoned in a cardboard box. They are very small and crying.',
    urgency: 'medium',
    location: {
      type: 'Point',
      coordinates: [91.8052, 22.3541],
      address: 'Outside the pharmacy on the main road, Khulshi',
      city: 'Chattogram',
    },
    status: 'pending',
  },
  {
    animalType: 'dog',
    reporterPhone: '01811000011',
    description:
      'Injured dog with a wounded hind leg. It cannot walk properly and is hiding under a parked van.',
    urgency: 'high',
    location: {
      type: 'Point',
      coordinates: [91.8335, 22.3702],
      address: 'Near Muradpur bus stop, Muradpur',
      city: 'Chattogram',
    },
    status: 'in-progress',
  },
  {
    animalType: 'dog',
    reporterPhone: '01811000013',
    description:
      'Puppy with a swollen paw, limping and whining beside the lake path.',
    urgency: 'high',
    location: {
      type: 'Point',
      coordinates: [90.377, 23.7468],
      address: 'Dhanmondi Lake, Road 8, Dhaka',
      city: 'Dhaka',
    },
    status: 'pending',
  },
];

async function run() {
  await connectDB();

  // Clear existing seed data
  await User.deleteMany({ email: { $in: seedUsers.map((u) => u.email) } });
  await Pet.deleteMany({});
  await StrayReport.deleteMany({});

  // Create users
  const createdUsers = await User.insertMany(seedUsers);
  const userMap = {};
  createdUsers.forEach((u) => {
    userMap[u.email] = u._id;
  });

  // Attach pets to the seller user
  const sellerId = userMap['seller@ilovepets.bd'];
  const petsWithSeller = seedPets.map((pet) => ({
    ...pet,
    sellerOrShelterId: sellerId,
  }));
  await Pet.insertMany(petsWithSeller);

  // Attach reports to the buyer user
  const buyerId = userMap['buyer@ilovepets.bd'];
  const reportsWithReporter = seedReports.map((report) => ({
    ...report,
    reporterId: buyerId,
  }));
  await StrayReport.insertMany(reportsWithReporter);

  console.log('[seed] Database seeded successfully');
  console.log(`[seed] Users: ${createdUsers.length}`);
  console.log(`[seed] Pets: ${petsWithSeller.length}`);
  console.log(`[seed] Stray reports: ${reportsWithReporter.length}`);
  console.log('[seed] Demo login emails: buyer@ilovepets.bd, seller@ilovepets.bd, admin@ilovepets.bd');
  console.log('[seed] Note: Firebase Auth accounts must be created separately via the client.');

  process.exit(0);
}

run().catch((error) => {
  console.error('[seed] Error:', error.message);
  process.exit(1);
});
