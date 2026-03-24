import { getDb } from '../infrastructure/db/connection';

export class WalletProjection {
    async handleBalanceUpdated(event: { payload: { userId: string, newBalance: number }, occurredAt: string }): Promise<void> {
        const { userId, newBalance } = event.payload;
        const db = getDb();

        console.log(`[Reports] Idempotent update for user ${userId} balance: ${newBalance}`);

        const query = `
            INSERT INTO report_users (user_id, wallet_balance)
            VALUES ($1, $2)
            ON CONFLICT (user_id) DO UPDATE 
            SET wallet_balance = EXCLUDED.wallet_balance;
        `;

        await db.query(query, [userId, newBalance]);
    }
}
