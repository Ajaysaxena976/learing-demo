import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

const appsDir = path.join(process.cwd(), 'apps');

const schemaUpdates: Record<string, string> = {
    'accounts': `
model User {
  id    String @id
  email String @unique
  name  String
  @@map("users")
}
`,
    'wallet': `
model Wallet {
  id      String @id
  userId  String @unique
  balance Decimal @default(0)
  @@map("wallets")
}
`,
    'admin': `
model Policy {
  id    String @id
  name  String
  rules Json
  @@map("policies")
}
`,
    'admin-accounts': `
model Admin {
  id    String @id
  email String @unique
  role  String
  @@map("admins")
}
`,
    'admin-wallet': `
model Pool {
  id      String @id
  balance Decimal @default(0)
  @@map("pools")
}
`,
    'master-learning': `
model Course {
  id     String @id
  title  String
  status String @default("DRAFT")
  @@map("courses")
}
`
};

async function main() {
    for (const [app, model] of Object.entries(schemaUpdates)) {
        const schemaPath = path.join(appsDir, app, 'src/infrastructure/db/prisma/schema.prisma');
        if (fs.existsSync(schemaPath)) {
            console.log(`Updating schema for ${app}...`);
            let content = fs.readFileSync(schemaPath, 'utf-8');
            if (!content.includes(model.trim())) {
                content += model;
                fs.writeFileSync(schemaPath, content);

                // Regenerate client
                console.log(`Regenerating client for ${app}...`);
                try {
                    execSync(`pnpm exec prisma generate --schema=${schemaPath}`, { stdio: 'inherit' });
                } catch (e) {
                    console.error(`Failed to generate client for ${app}`);
                }
            }
        }
    }
}

main();
