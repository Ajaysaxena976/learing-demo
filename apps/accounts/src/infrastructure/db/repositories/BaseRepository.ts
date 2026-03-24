import { prisma } from '../prisma';

export abstract class BaseRepository {
  protected readonly prisma = prisma;

  /**
   * Universal Transaction Helper
   * Ensures domain writes and outbox writes are atomic.
   */
  public async executeInTransaction<T>(work: (tx: any) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(work, {
      timeout: 30000, // Increase to 30s
    });
  }
}
