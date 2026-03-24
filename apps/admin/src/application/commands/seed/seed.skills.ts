// import { skills } from "apps/admin/src/infrastructure/data/SkillsSeed";
import { PrismaClient } from "apps/admin/src/infrastructure/db/prisma";
import { skills } from "../../../infrastructure/data/SkillsSeed";

export async function seedSkills(prisma: PrismaClient) {
  await prisma.skill.createMany({
    data: skills.map((name: string) => ({ name })),
    skipDuplicates: true
  });
}
