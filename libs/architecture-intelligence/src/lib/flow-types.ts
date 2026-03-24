
export interface FlowNode {
    id: string;
    type: 'SERVICE' | 'EVENT' | 'PROJECTION' | 'READ_MODEL';
    label: string;
    metadata?: Record<string, any>;
}

export interface FlowEdge {
    source: string;
    target: string;
    type: 'PRODUCES' | 'CONSUMES' | 'UPDATES' | 'TRIGGERS';
}

export interface FlowGraph {
    nodes: FlowNode[];
    edges: FlowEdge[];
    timestamp: string;
    lifecycles: ArchitectureLifecycle[];
}

export interface LifecycleStep {
    step: number;
    actor: 'User' | 'API' | 'Application' | 'Domain' | 'Infrastructure' | 'Kafka' | 'Projection' | 'DB' | 'Worker';
    action: string;
    description: string;
    type: 'SYNC' | 'ASYNC';
}

export interface ArchitectureLifecycle {
    id: string;
    title: string;
    description: string;
    steps: LifecycleStep[];
}
