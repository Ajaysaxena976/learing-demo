import {
    Tree,
    formatFiles,
    installPackagesTask,
    generateFiles,
    joinPathFragments,
    names,
    addProjectConfiguration,
    ProjectConfiguration,
    offsetFromRoot
} from '@nx/devkit';

interface Schema {
    name: string;
    api: boolean;
}

export default async function (tree: Tree, schema: Schema) {
    const { className, fileName, propertyName, constantName } = names(schema.name);
    const projectRoot = `apps/${fileName}`;

    // 1. Create Project Config
    const projectConfig: ProjectConfiguration = {
        root: projectRoot,
        projectType: 'application',
        sourceRoot: `${projectRoot}/src`,
        tags: [
            'type:app',
            'layer:microservice',
            `api:${schema.api}`
        ],
        targets: {
            build: {
                executor: '@nx/node:webpack',
                outputs: ['{options.outputPath}'],
                options: {
                    outputPath: `dist/apps/${fileName}`,
                    main: `${projectRoot}/src/main.ts`,
                    tsConfig: `${projectRoot}/tsconfig.app.json`
                }
            },
            serve: {
                executor: '@nx/node:node',
                options: {
                    buildTarget: `${fileName}:build`
                }
            },
            lint: {
                executor: '@nx/eslint:lint',
                outputs: ['{options.outputFile}'],
                options: {
                    lintFilePatterns: [`${projectRoot}/**/*.ts`]
                }
            },
            test: {
                executor: '@nx/jest:jest',
                outputs: [`{workspaceRoot}/coverage/{projectRoot}`],
                options: {
                    jestConfig: `${projectRoot}/jest.config.ts`,
                    passWithNoTests: true
                }
            }
        }
    };

    addProjectConfiguration(tree, fileName, projectConfig);

    // 2. Generate Files
    generateFiles(
        tree,
        joinPathFragments(__dirname, 'files'),
        projectRoot,
        {
            ...schema,
            className,
            fileName,
            propertyName,
            constantName,
            tmpl: '',
            offsetFromRoot: offsetFromRoot(projectRoot)
        }
    );

    // 3. Conditional API cleanup
    if (!schema.api) {
        if (tree.exists(`${projectRoot}/src/api`)) {
            tree.delete(`${projectRoot}/src/api`);
        }
    }

    // 4. Create empty directories via .gitkeep in templates

    await formatFiles(tree);
    return () => {
        installPackagesTask(tree);
    };
}
