import { connectDB } from '../config/db.js';
import env from '../config/env.js';
import Movie from '../models/Movie.js';
import Review from '../models/Review.js';
import User from '../models/User.js';
import { sampleMovies } from './seedData.js';

async function seedDatabase() {
  try {
    await connectDB();

    // 1. Ensure Admin account exists
    let admin = await User.findOne({ email: env.adminEmail.toLowerCase() });
    if (!admin) {
      admin = await User.create({
        name: 'Vault Curator',
        email: env.adminEmail.toLowerCase(),
        password: env.adminPassword,
        role: 'admin',
        bio: 'Keeper of the Haunted Space Archive.',
      });
      console.log(`[SEED] Created admin user: ${admin.email}`);
    } else {
      console.log(`[SEED] Admin user already exists: ${admin.email}`);
    }

    // 2. Ensure a standard reviewer user exists for sample reviews
    let critic = await User.findOne({ email: 'midnight.watcher@hauntedspace.com' });
    if (!critic) {
      critic = await User.create({
        name: 'Midnight Watcher',
        email: 'midnight.watcher@hauntedspace.com',
        password: 'haunted_viewer_pass',
        role: 'user',
        bio: 'Late-night connoisseur of fog, shadows, and silver-screen dread.',
      });
    }

    // 3. Upsert sample public-domain horror movies
    let insertedCount = 0;
    const seededMovies = [];
    for (const item of sampleMovies) {
      const existing = await Movie.findOne({ slug: item.slug });
      if (!existing) {
        const created = await Movie.create({
          ...item,
          createdBy: admin._id,
        });
        seededMovies.push(created);
        insertedCount++;
      } else {
        await Movie.updateOne({ _id: existing._id }, { $set: item });
        seededMovies.push(existing);
      }
    }
    console.log(
      `[SEED] Synced ${sampleMovies.length} horror films (${insertedCount} newly created).`
    );

    // 4. Add initial reviews if none exist yet
    const reviewCount = await Review.countDocuments();
    if (reviewCount === 0 && seededMovies.length >= 3) {
      await Review.insertMany([
        {
          movieId: seededMovies[0]._id.toString(),
          user: critic._id,
          rating: 5,
          scareLevel: 5,
          title: 'The blueprint for every zombie nightmare',
          comment:
            'Even decades later, the stark black-and-white cinematography and claustrophobic farmhouse tension hit harder than modern CGI.',
        },
        {
          movieId: seededMovies[1]._id.toString(),
          user: admin._id,
          rating: 5,
          scareLevel: 5,
          title: 'Dreamlike, uncanny perfection',
          comment:
            'That organ score and the hollow-eyed phantom at the abandoned pavilion stay etched in your mind long after the credits roll.',
        },
        {
          movieId: seededMovies[2]._id.toString(),
          user: critic._id,
          rating: 5,
          scareLevel: 4,
          title: 'Pure gothic shadow craft',
          comment:
            'Max Schreck as Count Orlok remains one of the most unsettling figures ever captured on celluloid.',
        },
      ]);
      console.log('[SEED] Added 3 sample community reviews.');
    }

    console.log('[SEED] Haunted Space database seeding complete.');
    process.exit(0);
  } catch (error) {
    console.error('[SEED] Failed:', error.message);
    process.exit(1);
  }
}

seedDatabase();
