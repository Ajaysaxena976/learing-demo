
// Helper to execute transactions
import { PrismaClient } from './../prisma/generated';

declare type PrismaTransaction = Omit<
  PrismaClient,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'
>;

export async function executeInTransaction<T>(
  prisma: PrismaClient,
  fn: (tx: PrismaTransaction) => Promise<T>
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    return await fn(tx as unknown as PrismaTransaction);
  });
}
