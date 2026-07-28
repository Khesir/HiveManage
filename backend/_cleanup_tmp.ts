import 'dotenv/config';
import { db, pool } from './drizzle/pool';
import { location, productLocationStock } from './drizzle/schema/ims';
import { like, inArray, or } from 'drizzle-orm';

async function main() {
  const stale = await db
    .select({ location_id: location.location_id })
    .from(location)
    .where(
      or(
        like(location.name, 'Test Location%'),
        like(location.name, 'Test Stock Location%'),
        like(location.name, 'Notif Test Location%'),
      ),
    );
  const ids = stale.map((l) => l.location_id);
  if (ids.length) {
    await db
      .delete(productLocationStock)
      .where(inArray(productLocationStock.location_id, ids));
    await db.delete(location).where(inArray(location.location_id, ids));
  }
  await pool.end();
  console.log('done', ids.length);
}
main();
