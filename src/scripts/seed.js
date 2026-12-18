import { connectToMongoDB, getCollections, mongoClient } from '../config/db.js';
import { getAuth } from '../config/auth.js';

const DEMO_USERS = [
  {
    name: 'Admin Coordinator',
    email: 'admin@crimsonpulse.org',
    password: 'Admin@1234',
    role: 'admin',
    status: 'active',
    bloodGroup: 'O+',
    district: 'Dhaka',
    upazila: 'Savar',
  },
  {
    name: 'Volunteer Lead',
    email: 'volunteer@crimsonpulse.org',
    password: 'Volunteer@1234',
    role: 'volunteer',
    status: 'active',
    bloodGroup: 'A+',
    district: 'Chattogram',
    upazila: 'Mirsharai',
  },
  {
    name: 'Rahim Donor',
    email: 'donor@crimsonpulse.org',
    password: 'Donor@1234',
    role: 'donor',
    status: 'active',
    bloodGroup: 'B+',
    district: 'Dhaka',
    upazila: 'Dhamrai',
  },
];

async function seed() {
  await connectToMongoDB();
  const auth = getAuth();
  const { users } = getCollections();

  for (const demo of DEMO_USERS) {
    const existing = await users.findOne({ email: demo.email });
    if (!existing) {
      await auth.api.signUpEmail({
        body: {
          name: demo.name,
          email: demo.email,
          password: demo.password,
          bloodGroup: demo.bloodGroup,
          district: demo.district,
          upazila: demo.upazila,
        },
      });
      console.log(`[Seed] Created user: ${demo.email}`);
    } else {
      console.log(`[Seed] User already exists: ${demo.email}`);
    }

    await users.updateOne(
      { email: demo.email },
      {
        $set: {
          role: demo.role,
          status: demo.status,
          bloodGroup: demo.bloodGroup,
          district: demo.district,
          upazila: demo.upazila,
          updatedAt: new Date(),
        },
      }
    );
    console.log(`[Seed] Ensured role="${demo.role}", status="${demo.status}" for ${demo.email}`);
  }

  await mongoClient.close();
  console.log('[Seed] Done!');
}

seed().catch((err) => {
  console.error('[Seed] Failed:', err);
  process.exit(1);
});
