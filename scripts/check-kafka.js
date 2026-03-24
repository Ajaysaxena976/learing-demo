const { Kafka } = require('kafkajs');

// Configuration
const KAFKA_BROKERS = ['18.190.22.131:9092'];
const TOPIC_NAME = 'test-topic'; // Change this to your desired topic

const kafka = new Kafka({
    clientId: 'event-publisher',
    brokers: KAFKA_BROKERS,
    connectionTimeout: 5000,
    retry: { retries: 2 }
});

async function run() {
    const admin = kafka.admin();
    const producer = kafka.producer();

    try {
        // 1. Connectivity Check (Admin)
        console.log(`--- Connecting to Kafka at ${KAFKA_BROKERS} ---`);
        await admin.connect();
        console.log('✅ Admin Connected.');

        // 2. Producer Connection
        await producer.connect();
        console.log('🚀 Producer Ready.');

        // 3. Publish Event
        console.log(`--- Publishing event to topic: ${TOPIC_NAME} ---`);
        const record = await producer.send({
            topic: TOPIC_NAME,
            messages: [
                {
                    key: 'event-1',
                    value: JSON.stringify({
                        message: 'Hello Kafka!',
                        timestamp: new Date().toISOString()
                    })
                },
            ],
        });

        console.log('✨ Event Published Successfully!');
        console.log('Metadata:', record);

        // Clean up
        await producer.disconnect();
        await admin.disconnect();
        process.exit(0);

    } catch (error) {
        console.error('❌ Failed to process Kafka event:');
        console.error(error.message);
        process.exit(1);
    }
}

run();