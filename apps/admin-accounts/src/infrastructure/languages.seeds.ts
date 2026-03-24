// import { getDb } from "./db/connection";

// import { PrismaClient } from "./db/prisma";
import { prisma } from "./db/prisma";




// export const languagesSeed = [
//   {
//     localeCode: 'en-GB',
//     languageName: 'English',
//     countryName: 'United Kingdom',
//     countryCode: 'GB',
//     flag: '🇬🇧',
//     isActive: true,
//   },
//   {
//     localeCode: 'fr-FR',
//     languageName: 'French',
//     countryName: 'France',
//     countryCode: 'FR',
//     flag: '🇫🇷',
//     isActive: true,
//   },
//   {
//     localeCode: 'es-ES',
//     languageName: 'Spanish',
//     countryName: 'Spain',
//     countryCode: 'ES',
//     flag: '🇪🇸',
//     isActive: true,
//   },
// ];

// export async function seedLanguages() {
//   const pool = getDb();

//   for (const lang of languagesSeed) {
//     await pool.query(
//       `
//       INSERT INTO languages
//       (locale_code, language_name, country_name, country_code, flag, is_active)
//       VALUES ($1, $2, $3, $4, $5, $6)
//       ON CONFLICT (locale_code) DO NOTHING;
//       `,
//       [
//         lang.localeCode,
//         lang.languageName,
//         lang.countryName,
//         lang.countryCode,
//         lang.flag,
//         lang.isActive,
//       ]
//     );
//   }

//   console.log('Languages seeded successfully');
// }

export const languagesSeed = [
  {
    localeCode: 'en-GB',
    languageName: 'English',
    countryName: 'United Kingdom',
    countryCode: 'GB',
    flag: '🇬🇧',
    isActive: true,
  },
  {
    localeCode: 'fr-FR',
    languageName: 'French',
    countryName: 'France',
    countryCode: 'FR',
    flag: '🇫🇷',
    isActive: true,
  },
  {
    localeCode: 'es-ES',
    languageName: 'Spanish',
    countryName: 'Spain',
    countryCode: 'ES',
    flag: '🇪🇸',
    isActive: true,
  },
];

export async function seedLanguages() {
  await prisma.language.createMany({
    data: languagesSeed,
    skipDuplicates: true,
  });

  console.log('Languages seeded successfully');
}