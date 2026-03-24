import {
    Tree,
    formatFiles,
    generateFiles,
    joinPathFragments,
    names,
    readProjectConfiguration
} from '@nx/devkit';

interface Schema {
    name: string;
    service: string;
}

export default async function (tree: Tree, schema: Schema) {
    const { className, fileName, propertyName, constantName } = names(schema.name);
    const serviceNames = names(schema.service);
    const projectRoot = `apps/${serviceNames.fileName}`;

    // 1. Safety Checks
    try {
        readProjectConfiguration(tree, serviceNames.fileName);
        if (!tree.exists(projectRoot)) {
            throw new Error(`Service '${schema.service}' does not exist at ${projectRoot}`);
        }

        // Check mandatory structure
        const mandatoryFolders = ['src/application', 'src/domain', 'src/infrastructure'];
        for (const folder of mandatoryFolders) {
            if (!tree.exists(`${projectRoot}/${folder}`)) {
                throw new Error(`Service '${schema.service}' is missing mandatory folder: ${folder}. Is this a Magnum service?`);
            }
        }

        // Check API tag if trying to generate controllers
        // For now we generate full stack, but ideally we'd check tags if we were conditionally generating API code
        // const isApi = projectConfig.tags?.some(t => t === 'api:true');

    } catch (e) {
        console.error(e);
        throw e;
    }

    // 2. Generate Files
    generateFiles(
        tree,
        joinPathFragments(__dirname, 'files'),
        projectRoot,
        {
            ...schema,
            featureName: fileName,
            featureClassName: className,
            featureConstantName: constantName,
            featurePropertyName: propertyName,
            serviceFileName: serviceNames.fileName,
            tmpl: ''
        }
    );

    // 3. Auto-wiring (Mock logic for now, would typically use AST transformations)
    // Registering in api/routes.ts
    const routesPath = `${projectRoot}/src/api/routes.ts`;
    if (tree.exists(routesPath)) {
        let routesContent = tree.read(routesPath, 'utf-8');
        if (routesContent) {
            const importLine = `import { ${propertyName}Controller } from './controllers/${fileName}.controller';`;
            const routeLine = `routes.post('/${fileName}', ${propertyName}Controller);`;

            if (!routesContent.includes(importLine)) {
                routesContent = `${importLine}\n${routesContent}`;
            }

            // Extremely naive injection, usually goes before export or inside function
            // Assuming a specific structure like "export const routes = Router();"
            if (routesContent.includes('export const routes = Router();')) {
                routesContent = routesContent.replace(
                    'export const routes = Router();',
                    `export const routes = Router();\n${routeLine}`
                );
            }

            tree.write(routesPath, routesContent);
        }
    } else {
        console.warn(`Warning: ${routesPath} not found. Skipping route registration.`);
    }

    await formatFiles(tree);
}
