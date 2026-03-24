import { Request, Response } from 'express';

// Mock DB Driver
const db = {
    query: async (sql: string, params: any[]) => ({ rows: [] as any[] })
};

export class UserReportController {
    async getUserOverview(req: Request, res: Response) {
        const { userId } = req.params;
        try {
            // Direct query to Read Model Table
            const result = await db.query('SELECT * FROM user_overviews WHERE user_id = $1', [userId]);

            if (result.rows.length === 0) {
                // Fallback or 404
                return res.status(404).json({ error: 'Report not generated yet' });
            }

            res.json(result.rows[0]);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    async getLeaderboard(req: Request, res: Response) {
        try {
            const result = await db.query('SELECT user_id, name, total_xp FROM user_overviews ORDER BY total_xp DESC LIMIT 10', []);
            res.json(result.rows);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }
}
