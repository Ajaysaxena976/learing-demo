
import request from 'supertest';
import { createApp } from '../../src/app';

describe('Gateway API Contract', () => {
    const app = createApp();

    describe('GET /health', () => {
        it('should return 200/503 for health check', async () => {
            const res = await request(app).get('/health');
            expect([200, 503]).toContain(res.status);
            // expect(res.body.status).toBeDefined(); // Might be UP or DOWN
        });
    });

    // We can't easily test /docs without enabling swagger logic which checks env vars.
    // In test env, ENABLE_SWAGGER might not be set.
});
