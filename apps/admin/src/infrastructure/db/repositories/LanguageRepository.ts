// // import { BaseRepository } from './BaseRepository';

// import { BaseRepository } from './BaseRepository';
// import { getDb } from '../connection';

// export class LanguageRepository extends BaseRepository {
//   async findAllActive() {
//     const pool = getDb(); // ✅ lazy access AFTER initDb()

//     const res = await pool.query(`
//       SELECT
//         locale_code AS "locale",
//         language_name AS "language",
//         country_name AS "country",
//         country_code AS "countryCode",
//         flag
//       FROM languages
//       WHERE is_active = true
//       ORDER BY language_name ASC
//     `);

//     return res.rows;
//   }
// }
import { BaseRepository } from './BaseRepository';

export class LanguageRepository extends BaseRepository {
  async findAllActive() {
    return this.prisma.language.findMany({
      where: { isActive: true },
      orderBy: { languageName: 'asc' },
      select: {
        id: true,
        localeCode: true,
        languageName: true,
        countryName: true,
        countryCode: true,
        flag: true,
      },
    });
  }
  //for adding language
  async findByLocaleCode(localeCode: string) {
    return this.prisma.language.findUnique({
        where: { localeCode }
    });
}

async create(data: {
    localeCode: string;
    languageName: string;
    countryName: string;
    countryCode: string;
    flag: string;
    isActive: boolean;
}) {
    return this.prisma.language.create({
        data
    });
}

//for deleteing language 
async findById(id: string) {
    return this.prisma.language.findUnique({
        where: { id }
    });
}

async deleteById(id: string) {
    return this.prisma.language.delete({
        where: { id }
    });
}


}



