import { PrismaClient } from './infrastructure/db/prisma/generated';
import * as crypto from 'crypto';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Explicitly load .env from app root
dotenv.config({ path: path.join(__dirname, '../.env') });

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding 20 Security Questions...');

    // await prisma.securityQuestion.deleteMany({}); // Preserving existing data

    const questions = require('./data/security-questions.json');

    for (const item of questions) {
        const exists = await prisma.securityQuestion.findFirst({
            where: { question: item.q }
        });

        if (!exists) {
            await prisma.securityQuestion.create({
                data: {
                    id: crypto.randomUUID(),
                    question: item.q,
                    answer: item.a
                }
            });
            console.log(`Created: ${item.q}`);
        } else {
            console.log(`Skipped (Exists): ${item.q}`);
        }
    }
    console.log('Seeding Complete.');
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
