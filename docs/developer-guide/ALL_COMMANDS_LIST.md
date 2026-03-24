# 📖 The Ultimate Command Manual (Detailed Edition) 🐴

This is the **Sacred List of Commands**. If you can type, you can run this project. No big brain required.

---

## 🛠️ 1. Setup (The "I just got here" commands)

### **pnpm install**
*   **When to use**: When you first clone the project or when someone adds a new library.
*   **Why**: It downloads all the pieces (node_modules) your project needs to breathe.
*   **Detailed Tip**: "Download the toys so we can play."

---

## 🏗️ 2. Infrastructure (The "Engines" commands)

### **npm run infra:up**
*   **When to use**: Every morning before you start coding.
*   **Why**: It starts the Database (Postgres) and the Messaging system (Kafka) inside Docker.
*   **Detailed Tip**: "Turn on the lights and the electricity."

### **npm run infra:down**
*   **When to use**: Before you go to sleep or when everything is broken and you want to reset.
*   **Why**: Stops all the background engines to save your computer's battery.
*   **Detailed Tip**: "Turn off everything and go home."

---

## 🪄 3. Code Generation (The "Magic" Buttons)

### **npm run gen:service -- --name=my-new-service**
*   **When to use**: When you want to create a NEW microservice.
*   **Why**: It builds the whole folder structure (API, Logic, Database layers) automatically so you don't make mistakes.
*   **Detailed Tip**: "Build a new room in my house."

### **nx generate ./tools/generators/contract-test:contract-test --producer=accounts --consumer=wallet**
*   **When to use**: When Service A (Consumer) needs to listen to events from Service B (Producer).
*   **Why**: It creates the "Sync Tests" to make sure both services speak the same language.
*   **Detailed Tip**: "Make sure two people can talk to each other without fighting."

---

## 🏃 4. Running the App (The "Play" commands)

### **npx nx serve <service-name>**
*   **When to use**: When you want to run one specific service (e.g., `accounts`).
*   **Why**: Starts the service and watches for changes. If you save a file, it restarts itself.
*   **Detailed Tip**: "Run just the kitchen."

### **npx nx run-many --target=serve --projects=gateway,accounts,wallet**
*   **When to use**: When you want to run multiple services at once.
*   **Why**: Instead of opening 10 terminals, you run one command for everything.
*   **Detailed Tip**: "Run the kitchen, the bedroom, and the living room at once."

---

## 🗄️ 5. Database & Prisma (The "Memory" commands)

### **npx prisma generate** (Run this inside `apps/<service>/src/infrastructure/db/prisma/`)
*   **When to use**: After you change the `schema.prisma` file (added a column or table).
*   **Why**: It updates the "Types" so your code knows about the new database structure.
*   **Detailed Tip**: "Update the map because I added a new wall."

### **npx prisma migrate dev --name <description>**
*   **When to use**: To sync your local database with your Prisma schema.
*   **Why**: It actually creates the tables in Postgres.
*   **Detailed Tip**: "Actually build the wall on the map."

---

## 🧪 6. Quality & Testing (The "Check" commands)

### **npx nx lint <service-name>**
*   **When to use**: Before you push your code.
*   **Why**: Checks if your code is "ugly" or breaks the architecture rules.
*   **Detailed Tip**: "Check if my room is clean."

### **npx nx test <service-name>**
*   **When to use**: To check if your logic is still working.
*   **Why**: Runs small tests to make sure you didn't break anything.
*   **Detailed Tip**: "Check if the lightbulb still works."

---

## 🆘 7. Troubleshooting (The "Oh No!" commands)

### **npx nx reset**
*   **When to use**: When Nx is acting weird or giving you errors that make no sense.
*   **Why**: Clears the internal cache and starts fresh.
*   **Detailed Tip**: "Slap the TV when the signal is bad."

### **$env:REPLAY_MODE="true"; npx nx serve <service-name>** (Windows PowerShell)
*   **When to use**: When you want a service to wipe its data and re-read everything from Kafka.
*   **Why**: To test if your service can "recover" its state from zero.
*   **Detailed Tip**: "Forget everything and re-read the history book."

---

## 🏁 Detailed Summary Check-list
1.  **Start coding**: `npm run infra:up` -> `npx nx serve <app>`
2.  **Add a feature**: Modify `schema.prisma` -> `prisma generate` -> Add logic.
3.  **Finished coding**: `npx nx lint` -> `npx nx test` -> Push code.
