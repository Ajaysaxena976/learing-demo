import { prisma } from '../prisma';

export abstract class BaseRepository {
  protected readonly prisma = prisma;

  /**
   * Universal Transaction Helper
   * Ensures domain writes and outbox writes are atomic.
   */
  protected async executeInTransaction<T>(work: (tx: any) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(work, {
      timeout: 10000, // 10s default timeout
    });
  }
}
