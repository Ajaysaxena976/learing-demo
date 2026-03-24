export interface ComputeTask {
    taskId: string;
    type: 'AI_TRAINING' | 'DATA_PROCESSING';
    payload: any;
    allocatedNodeId?: string;
}

export class TaskAllocator {
    allocateTask(task: ComputeTask, nodes: string[]): ComputeTask {
        // Simple Round Robin or Random
        const nodeId = nodes[Math.floor(Math.random() * nodes.length)];
        task.allocatedNodeId = nodeId;
        console.log(`[DePIN] Allocated task ${task.taskId} to node ${nodeId}`);
        return task;
    }
}
