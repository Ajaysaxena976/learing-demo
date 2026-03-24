// import { connectPrisma, prisma } from '../src/infrastructure/db/prisma/generated';
import { elasticClient } from '../infrastructure/search/elastic.client';
import { connectPrisma, prisma } from '../infrastructure/db/prisma';


async function reindexSkills() {
  try {
    console.log('Connecting to database...');
    await connectPrisma();

    console.log('Fetching skills from Postgres...');
    const skills = await prisma.skill.findMany();

    if (skills.length === 0) {
      console.log('No skills found in database.');
      return;
    }

    console.log(`Reindexing ${skills.length} skills into Elasticsearch...`);

    const body = skills.flatMap(skill => [
      { index: { _index: 'skills', _id: skill.id } },
      { id: skill.id, name: skill.name }
    ]);

    await elasticClient.bulk({ refresh: true, body });

    console.log('Reindex completed successfully.');
  } catch (error) {
    console.error('Reindex failed:', error);
  } finally {
    await prisma.$disconnect();
    process.exit(0);
  }
}

reindexSkills();
