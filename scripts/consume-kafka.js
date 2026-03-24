const { Kafka } = require('kafkajs');

// Configuration
const KAFKA_BROKERS = ['18.190.22.131:9092'];
const TOPIC_NAME = 'test-topic';

const kafka = new Kafka({
    clientId: 'event-listener',
    brokers: KAFKA_BROKERS,
});

async function run() {
    // 1. Initialize Consumer with a unique Group ID
    const consumer = kafka.consumer({ groupId: 'test-group' });

    console.log(`--- Connecting to Kafka at ${KAFKA_BROKERS} ---`);

    try {
        await consumer.connect();
        console.log('✅ Consumer Connected.');

        // 2. Subscribe to the topic
        // fromBeginning: true ensures you see messages sent before you started the script
        await consumer.subscribe({ topic: TOPIC_NAME, fromBeginning: true });
        console.log(`👂 Listening for events on: ${TOPIC_NAME}`);

        // 3. Run the message loop
        await consumer.run({
            eachMessage: async ({ topic, partition, message }) => {
                const prefix = `${topic}[${partition} | ${message.offset}] / ${message.timestamp}`;
                console.log(`- ${prefix} ${message.key}#${message.value}`);

                // Parse the JSON data
                try {
                    const data = JSON.parse(message.value.toString());
                    console.log('📦 Received Data:', data);
                } catch (e) {
                    console.log('📦 Received Raw:', message.value.toString());
                }
            },
        });

    } catch (error) {
        console.error('❌ Consumer Error:', error.message);
        process.exit(1);
    }
}

// Handle clean shutdown on Ctrl+C
const shutdown = async () => {
    console.log('\nStopping consumer...');
    process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

run();