export interface MagnumEvent<T = any> {
    eventId: string;        // Unique UUID for the event (Idempotency Key)
    eventType: string;      // Dot-notated type (e.g., "user.registered")
    eventVersion: number;   // Schema version (e.g., 1)
    occurredAt: string;     // ISO-8601 timestamp
    producer: string;       // Service name that emitted the event
    aggregateId: string;    // The unique ID of the entity (for Kafka key partitioning)
    metadata?: Record<string, any>; // Optional context (traceId, actorId, etc)
    payload: T;             // The actual business data
}

export interface UserRegistered {
    userId: string;
    email: string;
    name: string;
}

export const TOPICS = {
    USER_EVENTS: 'user-events',
    ADMIN_EVENTS: 'admin-events',
    LEARNING_EVENTS: 'learning-events',
    WALLET_EVENTS: 'wallet-events',
    REWARD_EVENTS: 'reward-events',
    DEPIN_EVENTS: 'depin-events',
    SYSTEM_EVENTS: 'system-events',
};

// Standard API Response Format
export interface ApiResponse<T = any> {
    success: boolean;
    statusCode: number;
    message: string;
    data?: T;
    error?: string; // Machine-readable error code (CONST_CASE)
    details?: any; // Validation errors or additional context
    stack?: string; // Stack trace (development only)
    meta?: Record<string, any>; // Pagination or other metadata
}

// Helper to create success response
export function success<T>(data: T, message: string = 'Success', statusCode: number = 200, meta?: Record<string, any>): ApiResponse<T> {
    return {
        success: true,
        statusCode,
        message,
        data,
        meta
    };
}

// Helper to create error response
export function failure(message: string, error: string = 'INTERNAL_ERROR', statusCode: number = 500, details?: any, stack?: string): ApiResponse {
    return {
        success: false,
        statusCode,
        message,
        error,
        details,
        stack
    };
}
