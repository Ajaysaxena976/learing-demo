
export interface Violation {
    ruleId: string;
    service: string;
    filePath?: string;
    severity: 'error' | 'warning';
    message: string;
    suggestedFix: string;
}

export interface ArchitectureState {
    status: 'CLEAN' | 'WARNING' | 'CRITICAL';
    violations: Violation[];
    timestamp: string;
}

export interface GraphNode {
    type: string;
    name: string;
    data: { root: string; tags?: string[] };
}

export interface ProjectGraph {
    nodes: Record<string, GraphNode>;
    dependencies: Record<string, { source: string; target: string }[]>;
}

export interface ArchitectureOptions {
    serviceName: string;
    enabled: boolean;
    healthChecks?: {
        db?: () => Promise<boolean>;
        kafka?: () => Promise<boolean>;
    };
}

export interface ServiceArchitectureState {
    serviceName: string;
    type: string;
    tags: string[];
    dependencies: string[];
    dependents: string[];
}

export interface ArchitectureHelp {
    description: string;
    constraints: string[];
    dataOwnership: string;
    explanation: string;
}

export interface ArchitectureExplanation {
    serviceName: string;
    role: string;
    analogy: string;
    comparison: {
        traditional: string;
        here: string;
    };
    layers: {
        name: string;
        purpose: string;
        analogy: string;
    }[];
    guidedTour: {
        safeFiles: string[];
        dangerZones: string[];
        startHere: string[];
    };
}
