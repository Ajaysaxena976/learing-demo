import { PrismaClient } from '../../../infrastructure/db/prisma/generated';
import { seedSkills } from './seed.skills';
import { seedCountryCodes } from './seed.countryCodes';
import { seedSubjects } from './seed.subjects';
import { seedTimezones } from './seed.timezones';
import { seedDocumentTypes } from './documentType.seed';
import { seedLanguages } from './languageSeed';
import { seedCountries } from './seed.countries';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { seedYearsOfExperience } from './seed.yearsOfExperience';


dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });
async function runSeed() {
  const prisma = new PrismaClient();

  try {
    console.log('🚀 Starting Admin Service Seeding...\n');

    // ===== SKILLS =====
    const skillCount = await prisma.skill.count();
    if (skillCount === 0) {
      console.log('🌱 No skills found. Seeding initial skills...');
      await seedSkills(prisma);
      console.log('✅ Skills seeded successfully\n');
    } else {
      console.log(`📚 Found ${skillCount} existing skills\n`);
    }

    // ===== DOCUMENT TYPES =====
    const documentTypeCount = await prisma.documentType.count();
    if (documentTypeCount === 0) {
      console.log('🌱 No document types found. Seeding initial document types...');
      await seedDocumentTypes(prisma);
      console.log('✅ Document types seeded successfully\n');
    } else {
      console.log(`📚 Found ${documentTypeCount} existing document types\n`);
    }

    // ===== SUBJECTS =====
    const subjectCount = await prisma.subject.count();
    if (subjectCount === 0) {
      console.log('🌱 No subjects found. Seeding subjects...');
      await seedSubjects(prisma);
      console.log('✅ Subjects seeded successfully\n');
    } else {
      console.log(`📚 Found ${subjectCount} existing subjects\n`);
    }

    // ===== TIMEZONES =====
    const timezoneCount = await prisma.timezone.count();
    if (timezoneCount === 0) {
      console.log('🌍 No timezones found. Seeding...');
      await seedTimezones(prisma);
      console.log('✅ Timezones seeded successfully\n');
    } else {
      console.log(`🌍 Found ${timezoneCount} existing timezones\n`);
    }

// ===== COUNTRIES =====
const countryCount = await prisma.country.count();
if (countryCount === 0) {
  console.log('🌍 No countries found. Seeding...');
  await seedCountries(prisma);
  console.log('✅ Countries seeded successfully\n');
} else {
  console.log(`🌍 Found ${countryCount} existing countries\n`);
}



  // ===== YEARS OF EXPERIENCE =====
    const yearsOfExperienceCount = await prisma.yearsOfExperience.count();
    if (yearsOfExperienceCount === 0) {
      console.log('📊 No years of experience found. Seeding...');
      await seedYearsOfExperience(prisma);
      console.log('✅ Years of experience seeded successfully\n');
    } else {
      console.log(`📊 Found ${yearsOfExperienceCount} existing years of experience entries\n`);
    }


    // ===== COUNTRY CODES =====
    const countryCodeCount = await prisma.countryCode.count();
    if (countryCodeCount === 0) {
      console.log('🌍 No country codes found. Seeding...');
      await seedCountryCodes(prisma);
      console.log('✅ Country codes seeded successfully\n');
    } else {
      console.log(`🌍 Found ${countryCodeCount} existing country codes\n`);
    }

  console.log('🌐 Checking and seeding languages...');
    const languageResult = await seedLanguages(prisma);
    console.log(`✅ Languages seeding completed: ${languageResult.created} created, ${languageResult.skipped} skipped\n`);

    console.log('\n✅ All seeding completed successfully');
  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runSeed();