
import * as fs from 'fs';
import * as path from 'path';
import { globSync } from 'glob';
import { FlowGraph, FlowNode, FlowEdge } from './flow-types';
import { STANDARD_FLOWS } from './flow-models';

export class FlowAnalyzer {

    public async analyze(): Promise<FlowGraph> {
        const nodes: FlowNode[] = [];
        const edges: FlowEdge[] = [];
        const uniqueNodes = new Set<string>();

        function addNode(id: string, type: FlowNode['type'], label: string) {
            if (!uniqueNodes.has(id)) {
                nodes.push({ id, type, label });
                uniqueNodes.add(id);
            }
        }

        function addEdge(source: string, target: string, type: FlowEdge['type']) {
            edges.push({ source, target, type });
        }

        // 1. Identify Services (from apps/ directories)
        const projectFiles = globSync('apps/**/project.json');
        for (const pFile of projectFiles) {
            try {
                const pContent = JSON.parse(fs.readFileSync(pFile, 'utf-8'));
                if (pContent.projectType === 'application') {
                    const serviceName = pContent.name;
                    addNode(`SERVICE:${serviceName}`, 'SERVICE', serviceName);
                }
            } catch (e) { }
        }

        // 2. Identify Events (heuristic: *.event.ts or *Event.ts)
        const eventFiles = globSync('**/*Event.ts', { ignore: ['**/node_modules/**', '**/dist/**'] });
        for (const file of eventFiles) {
            const parts = file.split(path.sep).join('/').split('/');
            const fileName = path.basename(file, '.ts');
            const serviceIndex = parts.indexOf('apps');
            let producerService = 'unknown';

            if (serviceIndex !== -1 && parts[serviceIndex + 1]) {
                producerService = parts[serviceIndex + 1];
            }

            // Node: Event
            const eventName = fileName;
            addNode(`EVENT:${eventName}`, 'EVENT', eventName);

            // Edge: Service -> Produces -> Event (Assumption: If defined in service, it produces it)
            if (producerService !== 'unknown') {
                // Ensure Producer Service Node exists (might be missed if project.json parsing failed)
                addNode(`SERVICE:${producerService}`, 'SERVICE', producerService);
                addEdge(`SERVICE:${producerService}`, `EVENT:${eventName}`, 'PRODUCES');
            }
        }

        // 3. Identify Consumers (heuristic: *.consumer.ts or usage of consumer.subscribe)
        // This requires reading content to find which event is consumed.
        // We'll look for strings like: "subscribe(EventName" or "on(EventName"
        const consumerFiles = globSync('**/*.ts', { ignore: ['**/node_modules/**', '**/dist/**', '**/*.spec.ts'] }); // Broad scan, potentially slow but necessary for static

        for (const file of consumerFiles) {
            // Optimization: only read likely files? No, let's read all source files but skip obvious non-code
            if (file.endsWith('.d.ts')) continue;

            const content = fs.readFileSync(file, 'utf-8');
            const parts = file.split(path.sep).join('/').split('/');
            const serviceIndex = parts.indexOf('apps');

            if (serviceIndex === -1 || !parts[serviceIndex + 1]) continue;
            const consumerService = parts[serviceIndex + 1];

            // Simple Regex for consumption patterns
            // specific to Magnum's likely usage or generic
            // Match: consumer.subscribe(MyEvent) or @EventPattern('MyEvent')
            const subscribeRegex = /subscribe\s*\(\s*([A-Z][a-zA-Z0-9]*Event)/g;
            let match;
            while ((match = subscribeRegex.exec(content)) !== null) {
                const eventName = match[1]; // Captured Event Name

                // We found a consumption!
                addNode(`EVENT:${eventName}`, 'EVENT', eventName); // Ensure event exists
                addNode(`SERVICE:${consumerService}`, 'SERVICE', consumerService);

                addEdge(`EVENT:${eventName}`, `SERVICE:${consumerService}`, 'CONSUMES');
            }

            // Check for Projections
            // Pattern: Class MyProjection ... handle(MyEvent)
            if (file.includes('projection') || file.includes('view')) {
                const projectionRegex = /class\s+([A-Z][a-zA-Z0-9]*Projection)/;
                const pMatch = projectionRegex.exec(content);
                if (pMatch) {
                    const projectionName = pMatch[1];
                    addNode(`PROJECTION:${projectionName}`, 'PROJECTION', projectionName);

                    // Link Service to Projection? Or Event to Projection?
                    // Let's link Event -> Triggers -> Projection
                    // We need to find which event it handles.
                    const handleRegex = /handle\s*\(\s*event\s*:\s*([A-Z][a-zA-Z0-9]*Event)/g;
                    let hMatch;
                    while ((hMatch = handleRegex.exec(content)) !== null) {
                        const eventName = hMatch[1];
                        addNode(`EVENT:${eventName}`, 'EVENT', eventName);
                        addEdge(`EVENT:${eventName}`, `PROJECTION:${projectionName}`, 'TRIGGERS');
                    }
                }
            }
        }

        return {
            nodes,
            edges,
            timestamp: new Date().toISOString(),
            lifecycles: STANDARD_FLOWS
        };
    }
}
