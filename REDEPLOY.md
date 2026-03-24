# How to Redeploy After Code Changes

## Option 1: Quick Redeploy (Recommended)

After pushing your code to GitHub, SSH into the server and run:

```bash
# SSH into server
gcloud compute ssh magnum-backend-1 --zone=us-central1-a

# Navigate to project
cd ~/magnum-master-backend

# Pull latest code
git pull origin dev

# Reinstall dependencies (if package.json changed)
pnpm install

# Restart services
pm2 restart all

# Check status
pm2 list
pm2 logs
```

## Option 2: Full Rebuild (If dependencies or Prisma schema changed)

```bash
# SSH into server
gcloud compute ssh magnum-backend-1 --zone=us-central1-a

# Navigate to project
cd ~/magnum-master-backend

# Pull latest code
git pull origin dev

# Reinstall dependencies
pnpm install

# Regenerate Prisma clients (if schema changed)
npx nx run-many --target=prisma:generate --all

# Restart services
pm2 restart all

# Check logs
pm2 logs
```

## Option 3: Automated Redeploy Script

Create a script on the server for one-command redeploy:

```bash
# On the server, create this file
cat << 'EOF' > ~/redeploy.sh
#!/bin/bash
cd ~/magnum-master-backend
echo "Pulling latest code..."
git pull origin dev
echo "Installing dependencies..."
pnpm install
echo "Restarting services..."
pm2 restart all
echo "Deployment complete!"
pm2 list
EOF

chmod +x ~/redeploy.sh
```

Then just run:

```bash
~/redeploy.sh
```

## From Your Local Machine (One Command)

You can also redeploy from your laptop without SSH:

```powershell
& "C:\Users\Dev_PC\AppData\Local\Google\Cloud SDK\google-cloud-sdk\bin\gcloud.cmd" compute ssh magnum-backend-1 --zone=us-central1-a --command="cd ~/magnum-master-backend && git pull origin dev && pnpm install && pm2 restart all && pm2 list"
```

## Troubleshooting

If services fail to start after redeployment:

```bash
pm2 logs --lines 100
```

If you need to stop and fully restart:

```bash
pm2 delete all
pm2 start "npx nx serve accounts" --name "magnum-accounts"
pm2 start "npx nx serve gateway" --name "magnum-gateway"
pm2 save
```
