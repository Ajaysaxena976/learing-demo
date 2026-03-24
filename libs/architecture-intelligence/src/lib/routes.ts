import { Express, Request, Response } from 'express';
import { ArchitectureAnalyzer } from './architecture-intelligence';
import { FlowAnalyzer } from './flow-analyzer';
import { ArchitectureOptions } from './types';
import { getDashboardHtml } from './dashboard';

export function registerArchitectureRoutes(app: Express, options?: ArchitectureOptions) {
    // If explicit options are provided and enabled is false, return early.
    if (options && options.enabled === false) {
        return;
    }

    const analyzer = new ArchitectureAnalyzer();
    const flowAnalyzer = new FlowAnalyzer();

    // 1. Full Violation Report
    const violationsHandler = async (_req: Request, res: Response) => {
        try {
            const report = await analyzer.analyze();
            res.status(report.status === 'CRITICAL' ? 500 : 200).json({
                ...report,
            });
        } catch (error) {
            res.status(500).json({ error: 'Failed to analyze architecture', details: error });
        }
    };

    app.get('/architecture/violations', violationsHandler);
    app.get('/__arch/violations', violationsHandler);

    // 2. Health Awareness (Runtime + Static)
    app.get('/__arch/health', async (_req: Request, res: Response) => {
        const archReport = await analyzer.analyze();

        let dbStatus = 'UNKNOWN';
        let kafkaStatus = 'UNKNOWN';
        let overallStatus = 'UP';

        if (options?.healthChecks?.db) {
            try {
                const isUp = await options.healthChecks.db();
                dbStatus = isUp ? 'UP' : 'DOWN';
            } catch (e) { dbStatus = 'DOWN'; }
        }

        if (options?.healthChecks?.kafka) {
            try {
                const isUp = await options.healthChecks.kafka();
                kafkaStatus = isUp ? 'UP' : 'DOWN';
            } catch (e) { kafkaStatus = 'DOWN'; }
        }

        if (dbStatus === 'DOWN' || kafkaStatus === 'DOWN' || archReport.status === 'CRITICAL') {
            overallStatus = 'DOWN';
        }

        res.status(overallStatus === 'UP' ? 200 : 503).json({
            status: overallStatus,
            service: options?.serviceName || 'unknown',
            timestamp: new Date().toISOString(),
            checks: {
                process: 'UP',
                db: dbStatus,
                kafka: kafkaStatus,
                architecture: archReport.status
            }
        });
    });

    // Alias for backward compatibility (just static arch health)
    app.get('/architecture/health', async (_req: Request, res: Response) => {
        const report = await analyzer.analyze();
        if (report.status === 'CRITICAL') {
            res.status(503).json({ status: 'DOWN', reason: 'Architecture Critical Violations Detected' });
        } else {
            res.status(200).json({ status: 'UP', violations: report.violations.length });
        }
    });

    // 3. Flow Intelligence (Static Flow)
    app.get('/__arch/flow', async (_req: Request, res: Response) => {
        try {
            const flow = await flowAnalyzer.analyze();
            res.status(200).json(flow);
        } catch (error) {
            res.status(500).json({ error: 'Failed to generate flow model', details: error });
            console.error(error);
        }
    });

    // 4. Service Specific State (Req: /__arch/state)
    app.get('/__arch/state', async (req: Request, res: Response) => {
        try {
            // Prioritize query param, then options, then error
            const serviceName = (req.query['service'] as string) || options?.serviceName;

            if (!serviceName) {
                res.status(400).json({ error: 'Service name is required (via options or ?service=QueryParam)' });
                return;
            }

            const state = await analyzer.getServiceState(serviceName);
            if (!state) {
                res.status(404).json({ error: `Service '${serviceName}' not found in architecture graph` });
                return;
            }
            res.status(200).json(state);
        } catch (error) {
            res.status(500).json({ error: 'Internal Error', details: error });
        }
    });

    // 5. Service Specific Help (Req: /__arch/help)
    app.get('/__arch/help', async (req: Request, res: Response) => {
        try {
            const serviceName = (req.query['service'] as string) || options?.serviceName;

            if (!serviceName) {
                res.status(400).json({ error: 'Service name is required (via options or ?service=QueryParam)' });
                return;
            }

            const help = await analyzer.getServiceHelp(serviceName);
            if (!help) {
                res.status(404).json({ error: `Help not found for service '${serviceName}'` });
                return;
            }
            res.status(200).json(help);
        } catch (error) {
            res.status(500).json({ error: 'Internal Error', details: error });
        }
    });

    // 6. Service Specific Explanation (Req: /__arch/explain)
    app.get('/__arch/explain', async (req: Request, res: Response) => {
        try {
            const serviceName = (req.query['service'] as string) || options?.serviceName;

            if (!serviceName) {
                res.status(400).json({ error: 'Service name is required (via options or ?service=QueryParam)' });
                return;
            }

            const explanation = await analyzer.getBeginnerExplanation(serviceName);
            if (!explanation) {
                res.status(404).json({ error: `Explanation not found for service '${serviceName}'` });
                return;
            }
            res.status(200).json(explanation);
        } catch (error) {
            res.status(500).json({ error: 'Internal Error', details: error });
            console.error(error);
        }
    });

    // 7. Visual Dashboard (Req: /__arch/dashboard)
    app.get('/__arch/dashboard', async (req: Request, res: Response) => {
        try {
            const serviceName = (req.query['service'] as string) || options?.serviceName;

            if (!serviceName) {
                res.status(400).send('<h1>Error</h1><p>Service name is required (?service=svcName)</p>');
                return;
            }

            const html = getDashboardHtml(serviceName);
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
            res.status(200).send(html);
        } catch (error) {
            res.status(500).send('<h1>Internal Error</h1>');
            console.error(error);
        }
    });
}
