import * as dotenv from 'dotenv';
import * as path from 'path';

const envPath = path.join(__dirname, '../.env');
console.log('Trying to load env from:', envPath);
dotenv.config({ path: envPath });

console.log('PORT:', process.env.PORT);
console.log('DATABASE_URL:', process.env.DATABASE_URL);
console.log('DB_NAME:', process.env.DB_NAME);
