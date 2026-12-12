import { getDb } from './index';

async function main() {
  await getDb();
  console.log('Database schema migrations verified successfully.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
