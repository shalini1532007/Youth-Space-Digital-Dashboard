import { getDb } from './index';
import { seedInitialData } from './seed-data';

async function main() {
  const db = await getDb();
  await seedInitialData(db);
  console.log('Simulated sample data seeded (if empty).');
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
