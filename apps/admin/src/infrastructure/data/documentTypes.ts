export const DOCUMENT_TYPES = [
    'Passport',
    'Driving License'
] as const;

export type DocumentType = typeof DOCUMENT_TYPES[number];