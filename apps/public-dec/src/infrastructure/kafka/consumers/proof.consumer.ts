import { BlockchainWriter } from '../../../blockchain/adapters/blockchain.interface';

export class PublicProofConsumer {
    constructor(private readonly writer: BlockchainWriter) { }

    async handleCoursePublished(event: any): Promise<void> {
        const { courseId, title, publishedAt } = event.payload;

        // Create a content fingerprint/hash
        const contentProof = `${courseId}:${title}:${publishedAt}`;
        // Assuming a simple hash for now
        const hash = Buffer.from(contentProof).toString('base64');

        console.log(`[PublicDec] Anchoring proof for course ${courseId}`);

        const txHash = await this.writer.writeHash(hash);

        console.log(`[PublicDec] Proof anchored. TX: ${txHash}`);
        // Could publish a 'ProofAnchored' event back to internal Kafka
    }
}
