import { BaseRepository } from './BaseRepository';

export class SecurityQuestionRepository extends BaseRepository {
    async getRandomQuestion() {
        const count = await this.prisma.securityQuestion.count();
        if (count === 0) return null;
        const skip = Math.floor(Math.random() * count);
        return this.prisma.securityQuestion.findFirst({ skip });
    }

    async findById(id: string) {
        return this.prisma.securityQuestion.findUnique({ where: { id } });
    }
}
