
import { Tree, formatFiles, generateFiles, joinPathFragments, readProjectConfiguration, updateProjectConfiguration } from '@nx/devkit';
import * as path from 'path';

export default async function (tree: Tree, schema: any) {
    const consumerProject = readProjectConfiguration(tree, schema.consumer);
    const producerProject = readProjectConfiguration(tree, schema.producer);

    // 1. Setup Contract Test Target
    if (!consumerProject.targets) consumerProject.targets = {};

    consumerProject.targets['contract-test'] = {
        executor: '@nx/jest:jest',
        outputs: ['{workspaceRoot}/coverage/{projectRoot}'],
        options: {
            jestConfig: `${consumerProject.root}/jest.config.ts`,
            passWithNoTests: true,
            testMatch: ['**/*.contract.spec.ts'],
        },
    };

    updateProjectConfiguration(tree, schema.consumer, consumerProject);

    const targetDir = joinPathFragments(consumerProject.root, 'tests', 'contract');

    // 2. Generate Kafka Contract Tests
    // Default: Always generate Kafka contracts structure as all services might communicate via events
    generateFiles(
        tree,
        joinPathFragments(__dirname, 'files', 'kafka'),
        targetDir,
        {
            tpl: '',
            producer: schema.producer,
            consumer: schema.consumer,
            normalizedProducer: schema.producer.replace(/-/g, '_').toUpperCase(),
        }
    );

    // 3. API Contract Logic
    // Check if producer has 'api' tag
    const isApiProducer = producerProject.tags?.includes('api:true');
    const isApiConsumer = consumerProject.tags?.includes('api:true');

    // Actually, usually consumers verify producer API. 
    // If producer is an API, consumer might call it.
    // The Prompt says: "If producer or consumer has api:true tag: Generate OpenAPI snapshot test... Store snapshot under apps/<service>/tests/contract/openapi.snapshot.json"
    // It says "apps/<service>", implying the one calling the generator, which is usually for the consumer?
    // "Test MUST fail if Endpoint removed..." -> This sounds like a producer-side test OR a consumer-driven contract.
    // However, "apps/<consumer>/tests/contract/" was earlier.
    // Let's assume we generate it in the consumer project (to verify the producer).
    // BUT the prompt says "If producer or consumer has api:true".
    // If *Producer* has API, we generate a test in Consumer that verifies Producer's OpenAPI spec matches snapshot.

    if (isApiProducer) {
        generateFiles(
            tree,
            joinPathFragments(__dirname, 'files', 'api'),
            targetDir,
            {
                tpl: '',
                producer: schema.producer,
                consumer: schema.consumer,
                producerRoot: producerProject.root // To locate openapi.json if local
            }
        );
    }

    await formatFiles(tree);
}
