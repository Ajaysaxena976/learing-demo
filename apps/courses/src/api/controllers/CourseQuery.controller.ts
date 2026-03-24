import { Request, Response } from 'express';

// Mock DB Driver
const db = {
    query: async (sql: string, params: any[]) => ({ rows: [] as any[] })
};

export class CourseQueryController {

    async getCatalog(req: Request, res: Response) {
        try {
            // Optimized Read Query
            const result = await db.query('SELECT * FROM public_courses ORDER BY published_at DESC LIMIT 20', []);
            res.json(result.rows);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    async getCourseDetails(req: Request, res: Response) {
        const { id } = req.params;
        try {
            const result = await db.query('SELECT * FROM public_courses WHERE course_id = $1', [id]);
            if (result.rows.length === 0) return res.status(404).json({ error: 'Course not found' });
            res.json(result.rows[0]);
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }
}
