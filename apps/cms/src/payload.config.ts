import path from 'path';
import { fileURLToPath } from 'url';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { buildConfig } from 'payload';
import sharp from 'sharp';
import { Alerts } from './collections/Alerts';
import { Articles } from './collections/Articles';
import { Authors } from './collections/Authors';
import { Media } from './collections/Media';
import { Sections } from './collections/Sections';
import { Users } from './collections/Users';
import { HomeFront } from './globals/HomeFront';
import { SiteText } from './globals/SiteText';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === 'production';

// Local defaults match docker-compose.yml, so no .env file is needed to start.
// Production must set both variables (in Vercel project settings).
const databaseUrl = process.env.DATABASE_URL ?? (isProduction ? undefined : 'postgres://dina:dina@localhost:5432/dina');
const secret = process.env.PAYLOAD_SECRET ?? (isProduction ? undefined : 'local-development-only-secret');
if (!databaseUrl || !secret) throw new Error('DATABASE_URL and PAYLOAD_SECRET must be set in production.');

export default buildConfig({
  serverURL: process.env.CMS_URL ?? 'http://localhost:3001',
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' | The Dina Times Newsroom' },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [Articles, Alerts, Authors, Media, Sections, Users],
  globals: [HomeFront, SiteText],
  editor: lexicalEditor(),
  secret,
  // Lets the reader site (another origin) call the REST API.
  cors: [process.env.READER_URL ?? 'http://localhost:3000'],
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: databaseUrl },
    // Development syncs the schema automatically; production uses migrations.
    push: !isProduction,
  }),
  sharp,
});
