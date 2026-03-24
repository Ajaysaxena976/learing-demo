
import * as fs from 'fs';
import * as path from 'path';
import { globSync } from 'glob';
import { ArchitectureState, Violation, ProjectGraph, ServiceArchitectureState, ArchitectureHelp, ArchitectureExplanation } from './types';

export class ArchitectureAnalyzer {

    private loadGraph(): ProjectGraph | null {
        try {
            const possiblePaths = [
                path.resolve(process.cwd(), 'dist/architecture-graph.json'),
                path.resolve(process.cwd(), 'architecture-graph.json'),
                path.resolve(process.cwd(), '../../dist/architecture-graph.json'),
                'C:/Users/mohds/OneDrive/Desktop/Magnum/master-magnum/dist/architecture-graph.json'
            ];

            for (const p of possiblePaths) {
                if (fs.existsSync(p)) {
                    const content = fs.readFileSync(p, 'utf-8');
                    return JSON.parse(content).graph;
                }
            }
        } catch (e) {
            // console.error('[Architecture] Error loading graph:', e);
        }
        return null;
    }

    public async analyze(): Promise<ArchitectureState> {
        const violations: Violation[] = [];
        const graph = this.loadGraph();

        if (graph) {
            for (const nodeName in graph.nodes) {
                const node = graph.nodes[nodeName];
                if (node.type !== 'app') continue;

                const deps = graph.dependencies[nodeName] || [];

                // Rule 1: Apps should not import other apps (Direct Coupling)
                deps.forEach(dep => {
                    const target = graph.nodes[dep.target];
                    if (target && target.type === 'app') {
                        violations.push({
                            ruleId: 'NO_APP_TO_APP_IMPORT',
                            service: nodeName,
                            message: `Service '${nodeName}' directly imports '${dep.target}'.`,
                            severity: 'error',
                            suggestedFix: 'Move shared logic to a library or use Event-Driven communication (Kafka) between services.'
                        });
                    }
                });
            }
        }

        // Structural Checks
        const projectFiles = globSync('apps/**/project.json');
        for (const pFile of projectFiles) {
            try {
                const pContent = JSON.parse(fs.readFileSync(pFile, 'utf-8'));
                if (pContent.projectType === 'application') {
                    const appRoot = path.dirname(pFile);
                    const serviceName = pContent.name || path.basename(appRoot);
                    const tags = pContent.tags || [];

                    // Rule: Missing Outbox
                    const outboxPath = path.join(appRoot, 'src', 'infrastructure', 'db', 'outbox');
                    const isGateway = serviceName.includes('gateway') || tags.includes('type:gateway');
                    const isInfra = tags.includes('type:infra');

                    if (!isGateway && !isInfra && !fs.existsSync(outboxPath)) {
                        violations.push({
                            ruleId: 'MISSING_OUTBOX',
                            service: serviceName,
                            message: 'Service missing src/infrastructure/db/outbox.',
                            severity: 'error',
                            suggestedFix: 'Create the outbox directory and implement the Transactional Outbox Pattern to guarantee event delivery.'
                        });
                    }

                    // Rule 6: Swagger usage outside API services
                    const isApi = tags.includes('layer:api') || tags.includes('api:true') || serviceName.includes('gateway');
                    const apiPath = path.join(appRoot, 'src', 'api');

                    // Check for @nestjs/swagger usage in package.json if easy, or file scan. 
                    // Let's rely on folder structure + file scan below for imports. 
                    // But here we check folder structure.
                    if (!isApi && fs.existsSync(apiPath)) {
                        violations.push({
                            ruleId: 'UNAUTHORIZED_API_LAYER',
                            service: serviceName,
                            message: 'Service has an src/api layer but is not flagged as an API service.',
                            severity: 'error',
                            suggestedFix: 'Remove src/api. Core services should trigger logic via Events, not HTTP endpoints. Or tag service with "layer:api" if intentional.'
                        });
                    }
                }
            } catch (e) {
                // ignore
            }
        }

        // File-Level Analysis
        const files = globSync('apps/**/*.ts', { ignore: ['**/node_modules/**', '**/*.spec.ts', '**/*.test.ts'] });

        for (const file of files) {
            const content = fs.readFileSync(file, 'utf-8');
            const parts = file.split(path.sep).join('/').split('/');
            if (parts.length < 4) continue;

            const serviceName = parts[1];
            const layer = parts.includes('domain') ? 'domain' :
                parts.includes('infrastructure') ? 'infrastructure' :
                    parts.includes('api') ? 'api' : 'other';

            // Rule 2: Domain importing infrastructure
            if (layer === 'domain') {
                if (content.includes("from '../infrastructure") || content.includes('from "../infrastructure')) {
                    violations.push({
                        ruleId: 'STRICT_DOMAIN_PURITY',
                        service: serviceName,
                        filePath: file,
                        message: 'Domain layer imports Infrastructure.',
                        severity: 'error',
                        suggestedFix: 'Invert the dependency. Define an interface in Domain, and implement it in Infrastructure. Domain must remain pure.'
                    });
                }

                // Rule 2 (Extended): Domain using external drivers directly
                if (content.includes("from 'kafkajs'") || content.includes('pg') || content.includes('typeorm')) {
                    violations.push({
                        ruleId: 'DOMAIN_NO_EXTERNAL_DEPS',
                        service: serviceName,
                        filePath: file,
                        message: 'Domain layer imports external driver (Kafka/DB).',
                        severity: 'error',
                        suggestedFix: 'Remove direct driver usage. Use repositories or port interfaces defined in the domain.'
                    });
                }
            }

            // Rule 4: Gateway importing Kafka directly
            if (serviceName.includes('gateway') && content.includes("from 'kafkajs'")) {
                violations.push({
                    ruleId: 'GATEWAY_DIRECT_KAFKA',
                    service: serviceName,
                    filePath: file,
                    message: 'Gateway uses direct kafkajs import.',
                    severity: 'warning',
                    suggestedFix: 'Use the @platform/kafka library wrapper instead of raw kafkajs for consistent logging and config.'
                });
            }

            // Rule 3: Infrastructure importing Domain Entities Incorrectly (Circular / Cross-Service)
            // Rule 5: Any service accessing another service DB
            // Heuristic warnings:

            if (content.includes("from '../../") && content.includes("/src/infrastructure/db")) {
                // Importing from another app's DB layer?
                // e.g. ../../admin-accounts/src/infrastructure/db
                violations.push({
                    ruleId: 'CROSS_SERVICE_DB_ACCESS',
                    service: serviceName,
                    filePath: file,
                    message: 'Potential direct access to another service\'s Database logic.',
                    severity: 'error',
                    suggestedFix: 'Services must own their data. Do not import DB repositories from other services. Use public APIs or Events.'
                });
            }

            // Rule 6 (File Check): Swagger usage
            if (!file.includes('apps/gateway') && !file.includes('apps/api') && content.includes("@nestjs/swagger")) {
                // Try to check if this specific service is allowed
                // This is a rough check. Ideally we check the project tags map.
                // We will skip this file-level check to avoid noise, relying on the structural check above or assume "UnAuthorized API Layer" covers it.
                // Actually, let's add it if we are sure it's not a gateway.
                if (!serviceName.includes('gateway') && !serviceName.includes('admin') && !file.includes('shared')) {
                    // 'admin' apps are often APIs.
                    // Let's assume structural check is enough for now.
                }
            }

            // Rule 7: Enforce Architecture Registration
            if (file.endsWith('bootstrap.ts') && !file.includes('dr-projection-service')) {
                if (!content.includes("registerArchitecture")) {
                    violations.push({
                        ruleId: 'MISSING_ARCH_REGISTRATION',
                        service: serviceName,
                        filePath: file,
                        severity: 'error',
                        message: 'Service bootstrap missing registerArchitecture() call.',
                        suggestedFix: 'Import registerArchitecture from @platform/architecture-intelligence and call it in bootstrap().'
                    });
                }
            }
        }

        const isCritical = violations.some(v => v.severity === 'error');
        const isWarning = violations.length > 0;

        return {
            status: isCritical ? 'CRITICAL' : isWarning ? 'WARNING' : 'CLEAN',
            violations,
            timestamp: new Date().toISOString()
        };
    }

    public async getServiceState(serviceName: string): Promise<ServiceArchitectureState | null> {
        const graph = this.loadGraph();

        if (!graph || !graph.nodes[serviceName]) return null;

        const node = graph.nodes[serviceName];
        const tags = node.data.tags || [];
        const type = tags.find(t => t.startsWith('type:'))?.split(':')[1]
            || tags.find(t => t.startsWith('layer:'))?.split(':')[1]
            || 'unknown';

        const dependencies = (graph.dependencies[serviceName] || [])
            .map(d => d.target)
            .filter(t => graph!.nodes[t]?.type === 'app');

        const dependents = Object.keys(graph.dependencies)
            .filter(source => graph!.dependencies[source].some(d => d.target === serviceName));

        return {
            serviceName,
            type,
            tags,
            dependencies,
            dependents
        };
    }

    public async getServiceHelp(serviceName: string): Promise<ArchitectureHelp | null> {
        const state = await this.getServiceState(serviceName);
        if (!state) return null;

        const { type } = state;
        let description = `A ${type} service within the Magnum platform.`;
        let explanation = '';
        let constraints: string[] = [];
        let dataOwnership = 'Owns its own specific domain data.';

        if (type === 'api' || state.tags.includes('layer:api')) {
            description = 'Public-facing API Gateway or Service.';
            explanation = 'This service exposes endpoints to the outside world (Frontend/Mobile). It creates Commands.';
            constraints = ['Must NOT be imported by Core services', 'Should not contain complex business logic'];
            dataOwnership = 'Owns API contracts and DTOs.';
        } else if (type === 'domain' || state.tags.includes('layer:domain')) {
            description = 'Core Business Domain Service.';
            explanation = 'The heart of the system. Processes Commands and emits Events.';
            constraints = ['Must NOT import Infrastructure directly', 'Must use Ports/Adapters', 'Cannot depend on API layer'];
        } else if (type === 'infra' || state.tags.includes('layer:infrastructure')) {
            description = 'Infrastructure Service.';
            explanation = 'Provides technical capabilities (DB, legacy adapters, generic tools).';
            constraints = ['Should be stateless where possible', 'No business rules inside'];
        }

        return {
            description,
            explanation,
            constraints,
            dataOwnership,
            // dependents: state.dependents 
        };
    }

    public async getBeginnerExplanation(serviceName: string): Promise<ArchitectureExplanation | null> {
        const state = await this.getServiceState(serviceName);
        if (!state) return null;

        const { type } = state;
        let explanation: ArchitectureExplanation = {
            serviceName,
            role: 'Generic Service',
            analogy: 'A worker bee.',
            comparison: { traditional: '', here: '' },
            layers: [],
            guidedTour: { safeFiles: [], dangerZones: [], startHere: [] }
        };

        if (type === 'api' || state.tags.includes('layer:api')) {
            explanation = {
                serviceName,
                role: "Receptionist & Translator",
                analogy: "Think of me like the Front Desk of a hotel.",
                comparison: {
                    traditional: "In a normal express app, I would also check the database and calculate prices.",
                    here: "Here, I ONLY check your ID, validate your request form, and pass the order to the Kitchen (Logic Layer). I don't cook!"
                },
                layers: [
                    { name: "Controllers", purpose: "Receive JSON, Validate Inputs", analogy: "The person answering the phone." },
                    { name: "DTOs", purpose: "Define exactly what inputs are allowed", analogy: "The blank forms guests must fill out." }
                ],
                guidedTour: {
                    safeFiles: ["src/api/v1/*.controller.ts", "src/api/v1/dtos/*.dto.ts"],
                    dangerZones: [],
                    startHere: ["Look at the Controller to see what URLs we support."]
                }
            };
        } else if (serviceName.includes('gateway')) {
            explanation = {
                serviceName,
                role: "The Main Gate",
                analogy: "Security Checkpoint & Router",
                comparison: {
                    traditional: "Usually mixed with the backend logic.",
                    here: "I sit in front of EVERYONE. I stop bad traffic before it hits the services."
                },
                layers: [
                    { name: "Proxy", purpose: "Route traffic", analogy: "Traffic Controller" }
                ],
                guidedTour: {
                    safeFiles: ["src/main.ts"],
                    dangerZones: ["src/infrastructure/db"],
                    startHere: ["Check main.ts to see standard middleware."]
                }
            };
        } else {
            // Default Domain / Core service
            explanation = {
                serviceName,
                role: "The Logic Expert",
                analogy: "The Chef in the Kitchen",
                comparison: {
                    traditional: "I would be mixed with API code.",
                    here: "I am PURE. I don't know about HTTP or JSON. I only know about Business Rules."
                },
                layers: [
                    { name: "Domain (Entity)", purpose: "Enforce invariants (rules)", analogy: "The Recipe." },
                    { name: "Application (Commands)", purpose: "Orchestrate the work", analogy: "The Head Chef calling out orders." },
                    { name: "Infrastructure", purpose: "Save data, Send emails", analogy: "The Fridge and the Oven." }
                ],
                guidedTour: {
                    safeFiles: ["src/domain/*.ts", "src/application/commands/*.ts"],
                    dangerZones: ["src/infrastructure/db/*.repository.ts (Don't put logic here!)"],
                    startHere: ["Start in src/domain - this is what this service IS."]
                }
            };
        }

        return explanation;
    }
}
