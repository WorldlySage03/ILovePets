/**
 * One-off script to create an admin user.
 * Sets a Firebase custom claim (role: admin) and creates/updates the MongoDB user.
 *
 * Usage:
 *   FIREBASE_PRIVATE_KEY="..." node scripts/makeAdmin.js <email> <name>
 *
 * Note: You must provide the Firebase UID separately — this script expects
 * the user to already exist in Firebase Auth (signed up via the client).
 * It updates the MongoDB record and the custom claim.
 */
import { initFirebaseAdmin, getFirebaseAuth } from '../src/config/firebaseAdmin.js';
import { connectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { env } from '../src/config/env.js';

const email = process.argv[2];
const name = process.argv[3];

if (!email || !name) {
  console.error('Usage: node scripts/makeAdmin.js <email> <name>');
  process.exit(1);
}

async function run() {
  await connectDB();
  initFirebaseAdmin();

  const auth = getFirebaseAuth();

  // Find the Firebase user by email
  let firebaseUser;
  try {
    firebaseUser = await auth.getUserByEmail(email);
  } catch (error) {
    console.error(`Firebase user not found: ${email}`);
    console.error('Make sure the user signed up via the client first.');
    process.exit(1);
  }

  // Set admin custom claim
  await auth.setCustomUserClaims(firebaseUser.uid, { role: 'admin' });
  console.log(`[makeAdmin] Set custom claim role=admin for ${firebaseUser.uid}`);

  // Upsert MongoDB user as admin
  const user = await User.findOneAndUpdate(
    { firebaseUid: firebaseUser.uid },
    {
      $setOnInsert: {
        firebaseUid: firebaseUser.uid,
        email: firebaseUser.email,
        name,
        role: 'admin',
      },
      $set: {
        email: firebaseUser.email,
        name,
        role: 'admin',
        isActive: true,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log(`[makeAdmin] MongoDB user updated: ${user.name} (${user.email}) role=${user.role}`);
  process.exit(0);
}

run().catch((error) => {
  console.error('[makeAdmin] Error:', error.message);
  process.exit(1);
});
