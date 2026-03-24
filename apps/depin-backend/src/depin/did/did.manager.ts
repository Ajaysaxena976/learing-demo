import { v4 as uuidv4 } from 'uuid';

export class DidManager {
    static generateDid(): string {
        return `did:magnum:${uuidv4()}`;
    }

    static verifyDid(did: string): boolean {
        return did.startsWith('did:magnum:');
    }
}
