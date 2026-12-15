// Nahraje fiktivní sdílená data (lib/demo-shared-seed.ts). Spouštět ručně: npm run db:seed
// Demo sbor s demo účty se založí sám při prvním demo přihlášení (lib/demo-data.ts).
import pg from "pg";
import { SHARED_SEED_SQL } from "../lib/demo-shared-seed.ts";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(SHARED_SEED_SQL);
await client.end();
console.log("seed: hotovo");
