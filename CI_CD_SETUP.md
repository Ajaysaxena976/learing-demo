# CI/CD Setup Guide - Auto Deploy on Push/Merge

## What I've Created

1. **GitHub Actions Workflow** (`.github/workflows/deploy-dev.yml`)
   - Automatically deploys when you push or merge to `dev` branch

2. **Docker Configuration** (`docker-compose.prod.yml`)
   - Production-ready Docker setup for all services

3. **Dockerfiles** for each service
   - `apps/accounts/Dockerfile`
   - `apps/gateway/Dockerfile`

## Setup Steps

### 1. Create GCP Service Account for GitHub Actions

Run these commands from your local terminal:

```powershell
# Create service account
& "C:\Users\Dev_PC\AppData\Local\Google\Cloud SDK\google-cloud-sdk\bin\gcloud.cmd" iam service-accounts create github-deployer --display-name="GitHub Actions Deployer" --project=magnummaster

# Grant necessary permissions
& "C:\Users\Dev_PC\AppData\Local\Google\Cloud SDK\google-cloud-sdk\bin\gcloud.cmd" projects add-iam-policy-binding magnummaster --member="serviceAccount:github-deployer@magnummaster.iam.gserviceaccount.com" --role="roles/compute.instanceAdmin.v1"

& "C:\Users\Dev_PC\AppData\Local\Google\Cloud SDK\google-cloud-sdk\bin\gcloud.cmd" projects add-iam-policy-binding magnummaster --member="serviceAccount:github-deployer@magnummaster.iam.gserviceaccount.com" --role="roles/iam.serviceAccountUser"

# Create and download key
& "C:\Users\Dev_PC\AppData\Local\Google\Cloud SDK\google-cloud-sdk\bin\gcloud.cmd" iam service-accounts keys create github-sa-key.json --iam-account=github-deployer@magnummaster.iam.gserviceaccount.com --project=magnummaster
```

### 2. Add Secret to GitHub

1. Go to your GitHub repository: <https://github.com/MEGNUMMETA-E-LEARNING/magnum-master-backend>
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Name: `GCP_SA_KEY`
5. Value: Paste the entire contents of `github-sa-key.json`
6. Click **Add secret**

### 3. Setup SSH Key for GitHub Actions

On your server, allow GitHub Actions to SSH:

```bash
# SSH into server
gcloud compute ssh magnum-backend-1 --zone=us-central1-a

# Add GitHub Actions to authorized users (this allows passwordless SSH)
echo "Your service account is already authorized via gcloud"
```

### 4. Test the Workflow

Push any change to the `dev` branch:

```powershell
git add .
git commit -m "Setup CI/CD"
git push origin dev
```

Go to GitHub → Actions tab to watch the deployment!

## Docker Deployment (Alternative)

If you want to use Docker instead of PM2:

### On the Server

```bash
# SSH into server
gcloud compute ssh magnum-backend-1 --zone=us-central1-a

cd ~/magnum-master-backend

# Stop PM2 services
pm2 delete all

# Start with Docker Compose
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Check status
docker-compose -f docker-compose.prod.yml ps
```

### Update GitHub Workflow for Docker

Replace the deploy step in `.github/workflows/deploy-dev.yml` with:

```yaml
      - name: Deploy to Server
        run: |
          gcloud compute ssh magnum-backend-1 \
            --zone=us-central1-a \
            --command="
              cd ~/magnum-master-backend && \
              git pull origin dev && \
              docker-compose -f docker-compose.prod.yml down && \
              docker-compose -f docker-compose.prod.yml build && \
              docker-compose -f docker-compose.prod.yml up -d && \
              docker-compose -f docker-compose.prod.yml ps
            "
```

## How It Works

1. You push code to `dev` branch
2. GitHub Actions triggers automatically
3. It SSHs into your GCP server
4. Pulls latest code
5. Restarts services (PM2 or Docker)
6. Done! ✅

## Monitoring

- **GitHub Actions**: Check deployment status at <https://github.com/MEGNUMMETA-E-LEARNING/magnum-master-backend/actions>
- **Server Logs**: `pm2 logs` or `docker-compose logs -f`
