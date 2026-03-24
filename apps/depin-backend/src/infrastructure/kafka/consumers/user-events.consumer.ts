import { DidManager } from '../../../depin/did/did.manager';
import { DepinProducer } from '../producers/depin-events.producer';

export class UserEventsConsumer {
    constructor(private readonly producer: DepinProducer) { }

    async handleUserRegistered(event: any): Promise<void> {
        const { userId } = event.payload;
        console.log(`[DePIN] Creating DID for new user ${userId}`);

        const did = DidManager.generateDid();

        // Persist DID (omitted)

        await this.producer.publishDidCreated(userId, did);
    }
}
