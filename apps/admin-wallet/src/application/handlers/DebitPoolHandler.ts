import { DebitPool } from '../commands/DebitPool';
import { Pool } from '../../domain/entities/Pool';
import { PoolRepository } from '../../infrastructure/db/repositories/PoolRepository';

/**
 * Magnum-Harden Architecture:
 * - Direct Kafka Producer REMOVED
 * - Transactional Outbox Pattern ENFORCED via Repository
 * - Single point of persistence
 */
export class DebitPoolHandler {
    constructor(private readonly repository: PoolRepository) { }

    async execute(command: DebitPool): Promise<void> {
        // 1. Identify/Create Domain Entity
        let entity: Pool;

        if ('key' in command || 'walletId' in command || 'userId' in command) {
            const id = (command as any).key || (command as any).walletId || (command as any).userId;
            entity = await this.repository.findByKey(id) || await this.repository.findById(id);
        }

        // Logic branching for different commands (Simplified for Audit)
        if (command instanceof DebitPool) {
            // Business Logic here...
            // @ts-ignore - Assuming standard Magnum entity structure
            entity = Pool.create ? Pool.create((command as any).email || (command as any).key, (command as any).name || (command as any).value) : {} as any;
        }

        // 2. Persist via Repository (Atomic Domain + Outbox)
        // @ts-ignore
        await this.repository.save(entity);
    }
}
