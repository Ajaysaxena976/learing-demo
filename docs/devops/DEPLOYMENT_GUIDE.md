# 🦒 ULTIMATE GUIDE: DEPLOYING MAGNUM ON UBUNTU (AWS) 🦒

**Goal**: Get the Magnum Backend running on a fresh Ubuntu Server (AWS EC2).
**Target Audience**: Absolute Beginner (or anyone who wants to copy-paste).
**OS**: Ubuntu 20.04 / 22.04 LTS

---

## 🛑 PART 1: CONNECT TO YOUR SERVER

1.  Open your **Terminal** (Mac/Linux) or **PowerShell** (Windows).
2.  Run the SSH command to connect to your AWS server. You need your `.pem` key file.
    ```bash
    # Example: ssh -i "my-key-pair.pem" ubuntu@ec2-1-2-3-4.compute-1.amazonaws.com
    ssh -i /path/to/your-key.pem ubuntu@YOUR_SERVER_IP
    ```

---

## 🛠️ PART 2: INSTALL THE TOOLS

Copy and paste these commands **ONE BY ONE**. If one fails, STOP and check why.

### 1. Update the System
```bash
sudo apt-get update
sudo apt-get upgrade -y
```

### 2. Install Git & Curl (To download stuff)
```bash
sudo apt-get install -y git curl
```

### 3. Install Node.js (Version 20)
We use a special script to get the correct version.
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```
**Check if it worked:**
```bash
node -v
# You should see something like v20.x.x
```

### 4. Install PNPM & PM2
*   **PNPM**: Installs libraries fast.
*   **PM2**: Keeps your server running forever (even if you disconnect).
```bash
sudo npm install -g pnpm pm2
```

### 5. Install Docker (For Database & Kafka)
This script handles everything automatically.
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
```

**Add your user to the Docker group** (So you don't need `sudo` for docker commands):
```bash
sudo usermod -aG docker $USER
```
**⚠️ IMPORTANT:** You typically need to **logout and log back in** for this change to take effect.
Type `exit` then SSH back in.

**Check if Docker works:**
```bash
docker ps
# It should list column headers like CONTAINER ID  IMAGE...
```

---

## 📥 PART 3: DOWNLOAD THE CODE

```bash
# 1. Clone the repository
git clone https://github.com/MEGNUMMETA-E-LEARNING/magnum-master-backend.git

# 2. Go into the folder
cd magnum-master-backend
```
*(Note: If the repository is private, it will ask for a Username and Password (Token). Make sure you have your GitHub Access Token ready.)*

---

## 📦 PART 4: INSTALL DEPENDENCIES

Now download all the libraries the project needs.
```bash
pnpm install
```
*(This takes 1-2 minutes. Wait for it to finish.)*

---

## 🏗️ PART 5: START THE INFRASTRUCTURE

This starts the Database (Postgres), Kafka, and Keycloak using Docker.

```bash
pnpm infra:up
```

**Wait for 60 seconds.**
Run this to check if they are running:
```bash
docker ps
```
You MUST see `postgres`, `kafka`, `zookeeper`, `keycloak` in the list.

---

## ⚙️ PART 6: CONFIGURE ENVIRONMENT VARIABLES

We need to create a config file (`.env`) for every single microservice.
Run this GIANT command block to do it all at once (Copy-Paste the whole thing):

```bash
cp apps/accounts/.env.example apps/accounts/.env
cp apps/admin/.env.example apps/admin/.env
cp apps/admin-accounts/.env.example apps/admin-accounts/.env
cp apps/admin-wallet/.env.example apps/admin-wallet/.env
cp apps/courses/.env.example apps/courses/.env
cp apps/decentralized-learning/.env.example apps/decentralized-learning/.env
cp apps/depin-backend/.env.example apps/depin-backend/.env
cp apps/dr-projection-service/.env.example apps/dr-projection-service/.env
cp apps/engine/.env.example apps/engine/.env
cp apps/gateway/.env.example apps/gateway/.env
cp apps/master-learning/.env.example apps/master-learning/.env
cp apps/notification/.env.example apps/notification/.env
cp apps/private-dec/.env.example apps/private-dec/.env
cp apps/public-dec/.env.example apps/public-dec/.env
cp apps/reports/.env.example apps/reports/.env
cp apps/wallet/.env.example apps/wallet/.env
```

Now all your services have the default configuration. This works out-of-the-box with Docker.

---

## 🔨 PART 7: BUILD EVERYTHING

We build the code to make sure there are no errors.
```bash
npx nx run-many -t build --all
```
*(This might take a few minutes. You should see lots of Green checks ✅).*
    
### Option: Build only Specific Services
If you don't want to build everything:
```bash
npx nx run-many -t build -p gateway accounts
```

---

## 🚀 PART 8: RUN THE SERVICES (LIVE!)

We use **PM2** to run the application in the background.

### Option 1: Run EVERYTHING (All 16 Services)
```bash
pm2 start "npx nx run-many -t dev --all" --name magnum-backend
```

### Option 2: Run Specific Services Only
If you only need the **Gateway** and **Accounts** service (for example, to save memory):

```bash
# Start Gateway
pm2 start "npx nx run gateway:dev" --name magnum-gateway

# Start Accounts
pm2 start "npx nx run accounts:dev" --name magnum-accounts
```
*(You can do this for any service name found in the `apps/` folder)*

### Checking the logs
To see what is happening:
```bash
pm2 logs magnum-backend
```
To stop watching logs, press `Ctrl + C`.

### Saving the process
To make sure it restarts if the server reboots:
```bash
pm2 save
pm2 startup
# (Run the command that pm2 startup tells you to run)
```

---

## � PART 9: MAKE IT PUBLIC (NGINX EXPOSED)

Right now, your app is running on port 3000, but the world expects port 80 (HTTP). We use **Nginx** to forward traffic.

### 1. Install Nginx
```bash
sudo apt-get install -y nginx
```

### 2. Configure Nginx
Remove the default config and create a new one:
```bash
sudo rm /etc/nginx/sites-enabled/default
sudo nano /etc/nginx/sites-available/magnum
```

**Paste this into the file** (Ctrl+V):
*(Replace `your-domain.com` with your actual domain, or your IP address if you don't have one)*

```nginx
server {
    listen 80;
    server_name your-domain.com; # <--- PUT YOUR DOMAIN OR IP HERE

    location / {
        proxy_pass http://localhost:3000; # Forward to our Gateway
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Save and Exit: `Ctrl + X`, then `Y`, then `Enter`.

### 3. Activate the Site
```bash
sudo ln -s /etc/nginx/sites-available/magnum /etc/nginx/sites-enabled/
sudo nginx -t
# You should see "syntax is ok"
sudo systemctl restart nginx
```

---

## 🔒 PART 10: ADD SSL (HTTPS) - *Optional but Recommended*

If you have a domain name (like `magnum.com`), do this to get a padlock 🔒.

1.  **Install Certbot:**
    ```bash
    sudo apt-get install -y certbot python3-certbot-nginx
    ```

2.  **Get the Certificate:**
    ```bash
    sudo certbot --nginx -d your-domain.com
    ```
     Follow the instructions on screen.

---

## 🛡️ PART 11: AWS FIREWALL (IMPORTANT!)

If you cannot access your IP address in the browser, **AWS is blocking you**.

1.  Go to **AWS Console** > **EC2**.
2.  Click on your **Instance**.
3.  Click the **Security** tab > Click the **Security Group**.
4.  Click **Edit inbound rules**.
5.  **Add these rules:**
    *   **Type**: HTTP, **Source**: Anywhere (0.0.0.0/0)
    *   **Type**: HTTPS, **Source**: Anywhere (0.0.0.0/0)
    *   **Type**: Custom TCP, **Port**: 3000, **Source**: Anywhere (0.0.0.0/0) (Optional, for testing)
6.  Click **Save rules**.

---

## 🔄 PART 12: HOW TO UPDATE THE CODE LATER

When you change code on your computer and push to GitHub, here is how you update the server:

1.  **Login to server**: `ssh ...`
2.  **Go to folder**: `cd magnum-master-backend`
3.  **Download changes**: `git pull`
4.  **Install new libraries** (if any): `pnpm install`
5.  **Rebuild**:
    ```bash
    npx nx run-many -t build --all
    ```
6.  **Restart App**:
    ```bash
    pm2 restart magnum-backend
    ```

---

## 🆘 TROUBLESHOOTING CHEATSHEET

**Q: "Permission denied" on Docker?**
A: Run `sudo usermod -aG docker $USER`, then **logout** (exit) and login again.

**Q: "502 Bad Gateway" in browser?**
A: Nginx is running, but your Node app (PM2) is crashed or not started. Run `pm2 status` to check.

**Q: Build failed with "OOM" / "Killed"?**
A: Your server ran out of RAM. Adding swap memory helps:
    ```bash
    sudo fallocate -l 4G /swapfile
    sudo chmod 600 /swapfile
    sudo mkswap /swapfile
    sudo swapon /swapfile
    ```

**Q: How do I see the App Logs?**
A: `pm2 logs` or `pm2 logs magnum-backend`

**Q: How do I see Database Logs?**
A: `docker logs master-magnum-postgres-1` (or whatever `docker ps` shows as the name).

---
**Congratulations! You are now a DevOps Engineer. 🦒**
