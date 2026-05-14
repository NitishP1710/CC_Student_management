# EC2 Deployment Guide (React + Node/Express + MongoDB Atlas)

This guide deploys your project with this structure:

- frontend: React (Vite build output served by Nginx)
- backend: Node.js + Express API (kept alive with PM2)
- database: MongoDB Atlas (cloud-hosted)

## 1. AWS Setup

### 1.1 Launch EC2

- AMI: Ubuntu Server 22.04 LTS (or 24.04 LTS)
- Instance type: t2.micro (free-tier) or higher
- Storage: 16 GB+ recommended

### 1.2 Security Group Inbound Rules

- SSH (22): your IP only
- HTTP (80): 0.0.0.0/0
- HTTPS (443): 0.0.0.0/0

Note: Do not expose backend port 5050 publicly. Nginx will proxy API traffic internally.

## 2. Connect to EC2

From your local machine:

```bash
chmod 400 your-key.pem
ssh -i your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

## 3. Install Required Software

Update system packages:

```bash
sudo apt update && sudo apt upgrade -y
```

Install base tools:

```bash
sudo apt install -y git curl nginx
```

Install Node.js 22:

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs build-essential
node -v
npm -v
```

Install PM2 globally:

```bash
sudo npm install -g pm2
```

## 4. Clone Project and Install Dependencies

```bash
cd /home/ubuntu
git clone <YOUR_GIT_REPO_URL> Student-Record
cd Student-Record
npm run install:all
npm install
```

## 5. Set Up MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account and create a cluster
3. Create a database user with credentials
4. Whitelist your EC2 public IP in Network Access
5. Get your connection string:
   - Click "Connect" → "Drivers"
   - Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority`)
   - Replace `<username>`, `<password>`, and database name as needed

## 6. Configure Backend Environment

Create backend env file:

```bash
cp backend/.env.example backend/.env
```

Edit backend env:

```bash
nano backend/.env
```

Use values like:

```env
PORT=5050
CLIENT_URL=http://YOUR_EC2_PUBLIC_IP
MONGODB_URI=mongodb+srv://username:password@your-cluster.mongodb.net/student_records?retryWrites=true&w=majority
```

Replace `username`, `password`, and `your-cluster` with your MongoDB Atlas credentials.

## 7. Build Frontend for Production

```bash
cd /home/ubuntu/Student-Record/frontend
npm run build
```

Build output will be in `frontend/dist`.

## 8. Start Backend with PM2

```bash
cd /home/ubuntu/Student-Record/backend
pm2 start src/server.js --name student-record-backend
pm2 save
pm2 startup systemd
```

After `pm2 startup systemd`, run the command PM2 prints (it configures auto-start on reboot).

Check backend logs/status:

```bash
pm2 status
pm2 logs student-record-backend
```

## 9. Configure Nginx (Serve React + Proxy /api)

Create Nginx site config:

```bash
sudo nano /etc/nginx/sites-available/student-record
```

Paste:

```nginx
server {
    listen 80;
    server_name _;

    root /home/ubuntu/CC_Student_management/frontend/dist;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:5050;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location / {
        try_files $uri /index.html;
    }
}
```

Enable site and reload Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/student-record /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx
```

```
sudo chmod o+x /home/ubuntu
sudo chmod -R 755 /home/ubuntu/CC_Student_management
```
## 10. Validate Deployment

Health check:

```bash
curl http://127.0.0.1:5050/api/health
```

Open in browser:

```text
http://YOUR_EC2_PUBLIC_IP
```

You should see the React app and be able to add/update/retrieve student records.

## 11. Update App After New Code Push

```bash
cd /home/ubuntu/Student-Record
git pull
npm run install:all

cd frontend
npm run build

cd ../backend
pm2 restart student-record-backend

sudo systemctl reload nginx
```

## 12. Optional: Enable HTTPS (Recommended)

Install Certbot:

```bash
sudo apt install -y certbot python3-certbot-nginx
```

If you have a domain pointing to EC2:

```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

## 13. Troubleshooting

Check backend process:

```bash
pm2 status
pm2 logs student-record-backend --lines 100
```

Check Nginx logs:

```bash
sudo tail -n 100 /var/log/nginx/error.log
sudo tail -n 100 /var/log/nginx/access.log
```

Check occupied ports:

```bash
sudo lsof -nP -iTCP -sTCP:LISTEN
```

If frontend cannot call API:

- Verify Nginx `/api/` proxy block exists
- Verify PM2 backend is running on 5050
- Verify backend `.env` MONGODB_URI is correct
- Verify MongoDB Atlas IP whitelist includes your EC2 public IP
- Test MongoDB connection: `pm2 logs student-record-backend` for connection errors
