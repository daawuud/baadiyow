---
noteId: "37fc0e8043c511f189ba3dbcadc4cba2"
tags: []

---

# Deployment Guide

## Overview

This guide covers deploying the Family Website to production environments.

## Pre-Deployment Checklist

- [ ] Change admin password from default
- [ ] Update JWT_SECRET in backend/.env to a strong, random value
- [ ] Set NODE_ENV to 'production'
- [ ] Update CORS origins to match your domain
- [ ] Backup database
- [ ] Test all features in staging
- [ ] Set up HTTPS/SSL certificate
- [ ] Configure domain name
- [ ] Plan maintenance window

---

## Environment Configuration

### Backend Environment Variables

Create a `.env` file in the backend directory:

```env
# Server
NODE_ENV=production
PORT=5001

# Database
DATABASE_URL=postgresql://root:jinK00s@1447a@localhost:5432/family_website

# Security
JWT_SECRET=your-very-long-random-secret-key-change-this-in-production
JWT_EXPIRATION=24h

# CORS
CORS_ORIGIN=https://yourdomain.com

# Email (optional for future features)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-password
```

### Generate Secure JWT Secret

```bash
# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Using OpenSSL
openssl rand -hex 32
```

---

## Deployment Options

### Option 1: Traditional Server (VPS/Dedicated)

#### Using DigitalOcean, Linode, AWS EC2, or Similar

**Step 1: Provision Server**
- Ubuntu 22.04 LTS recommended
- Minimum 2GB RAM, 1GB storage
- Static IP address

**Step 2: Install Dependencies**

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Nginx (reverse proxy)
sudo apt install -y nginx

# Install PM2 (process manager)
sudo npm install -g pm2
```

**Step 3: Setup Database**

```bash
# Create database user
sudo -u postgres psql -c "CREATE ROLE root WITH LOGIN PASSWORD 'jinK00s@1447a';"

# Create database
sudo -u postgres psql -c "CREATE DATABASE family_website OWNER root;"

# Apply schema
sudo -u postgres psql -d family_website -f /path/to/schema.sql
```

**Step 4: Deploy Application**

```bash
# Clone repository (or upload files)
cd /var/www
git clone <your-repo> family-web
cd family-web

# Setup backend
cd backend
npm install --production
pm2 start server.js --name "family-web-backend"

# Setup frontend
cd ../frontend
npm install
npm run build
```

**Step 5: Configure Nginx**

Create `/etc/nginx/sites-available/family-web`:

```nginx
# Backend API
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Frontend
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    root /var/www/family-web/frontend/dist;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location /api {
        proxy_pass http://localhost:5001;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/family-web /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

**Step 6: Setup SSL with Let's Encrypt**

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com

# Auto-renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

**Step 7: Setup PM2 Startup**

```bash
pm2 startup
pm2 save

# Monitor
pm2 monit
```

---

### Option 2: Heroku Deployment

#### Quick Deployment to Heroku

**Step 1: Create Heroku App**

```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create family-web-site
```

**Step 2: Add PostgreSQL**

```bash
heroku addons:create heroku-postgresql:hobby-dev -a family-web-site

# Get database URL
heroku config -a family-web-site | grep DATABASE_URL
```

**Step 3: Set Environment Variables**

```bash
heroku config:set JWT_SECRET=your-secret-key -a family-web-site
heroku config:set NODE_ENV=production -a family-web-site
```

**Step 4: Deploy Backend**

Create `Procfile` in backend directory:
```
web: node server.js
```

Deploy:
```bash
# Create Heroku app for backend
heroku create family-web-api

# Add PostgreSQL
heroku addons:create heroku-postgresql:hobby-dev

# Set config
heroku config:set JWT_SECRET=your-secret-key

# Push
git push heroku main
```

**Step 5: Deploy Frontend to Netlify**

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build
cd frontend && npm run build

# Deploy
netlify deploy --prod --dir=dist
```

Update API base URL in frontend to point to Heroku backend.

---

### Option 3: Docker Deployment

#### Containerize Application

**Backend Dockerfile:**

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

EXPOSE 5001

CMD ["node", "server.js"]
```

**Frontend Dockerfile:**

```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

**docker-compose.yml:**

```yaml
version: '3.8'

services:
  database:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: root
      POSTGRES_PASSWORD: jinK00s@1447a
      POSTGRES_DB: family_website
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./database/schema.sql:/docker-entrypoint-initdb.d/schema.sql
    ports:
      - "5432:5432"

  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgresql://root:jinK00s@1447a@database:5432/family_website
      JWT_SECRET: ${JWT_SECRET}
      NODE_ENV: production
    ports:
      - "5001:5001"
    depends_on:
      - database

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
```

**Deploy with Docker:**

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

---

## Post-Deployment

### Verify Everything Works

```bash
# Check frontend
curl https://yourdomain.com

# Check API
curl https://api.yourdomain.com/api/health

# Check admin login
# Visit https://yourdomain.com/admin/login
```

### Setup Monitoring

#### Using PM2 Plus
```bash
pm2 install pm2-auto-pull
pm2 plus
```

#### Using New Relic
```bash
npm install newrelic --save
# Add to top of server.js: require('newrelic');
```

### Setup Backups

#### Automated PostgreSQL Backups
```bash
# Create backup script
sudo mkdir -p /backups
sudo chown postgres:postgres /backups

# Add to crontab
sudo crontab -e -u postgres
# Add: 0 2 * * * /usr/bin/pg_dump -U root -d family_website > /backups/family_website_$(date +\%Y\%m\%d).sql
```

#### Upload to Cloud Storage
```bash
# Using AWS S3
aws s3 cp /backups/family_website_backup.sql s3://your-bucket/backups/
```

---

## Performance Optimization

### Frontend Optimization

```bash
# Minimize bundle size
npm run build

# Enable gzip compression (in nginx)
gzip on;
gzip_types text/plain text/css application/json application/javascript;
```

### Backend Optimization

- Enable connection pooling (already configured in pg pool)
- Add database indexes
- Implement caching for API responses
- Use CDN for static assets

### Database Optimization

```sql
-- Add indexes
CREATE INDEX idx_announcements_published ON announcements(is_published);
CREATE INDEX idx_slides_display_order ON slides(display_order);
CREATE INDEX idx_events_date ON events(date);

-- Analyze performance
ANALYZE;
```

---

## Scaling

### Horizontal Scaling

For high traffic, run multiple backend instances:

```bash
# Using PM2 cluster mode
pm2 start server.js -i max --name "family-web"

# Check
pm2 list
```

### Vertical Scaling

Increase server resources:
- Upgrade RAM
- Increase storage
- Use faster CPU

### Database Scaling

- Enable read replicas
- Implement caching layer (Redis)
- Archive old announcements

---

## Security in Production

### HTTPS/SSL
- ✅ Use Let's Encrypt (free)
- Set HSTS headers
- Redirect HTTP to HTTPS

### Database Security
- Change default credentials
- Use environment variables
- Implement firewall rules
- Enable PostgreSQL SSL

### Application Security
- Keep dependencies updated: `npm audit`
- Use helmet.js (already included)
- Implement rate limiting
- Enable CORS restrictively
- Validate all inputs

### Infrastructure Security
- Keep OS updated: `sudo apt update && upgrade`
- Use firewall: `ufw`
- SSH key-only authentication
- Disable root login
- Regular security audits

---

## Monitoring & Alerts

### Health Checks

```bash
# Add to cron (every 5 minutes)
*/5 * * * * curl https://yourdomain.com/api/health

# Create uptime monitoring at:
# - UptimeRobot.com
# - Pingdom.com
# - StatusPage.io
```

### Error Tracking

```bash
# Using Sentry
npm install @sentry/node
# Add to server.js
```

### Log Aggregation

```bash
# Using PM2 Plus
pm2 plus

# Or ELK Stack for detailed logs
```

---

## Rollback & Recovery

### Backup Management

```bash
# Create backup before deployment
pg_dump -U root family_website > backups/pre-deploy-backup.sql

# Restore if needed
psql -U root family_website < backups/pre-deploy-backup.sql
```

### Zero-Downtime Deployment

1. Deploy to staging first
2. Test thoroughly
3. Use blue-green deployment
4. Keep old version running during deployment
5. Switch traffic only after verification

---

## Maintenance

### Regular Tasks

- **Weekly**: Review logs, monitor disk space
- **Monthly**: Update dependencies, review security
- **Quarterly**: Full backup test, capacity planning
- **Annually**: Security audit, performance review

### Update Dependencies

```bash
# Check for updates
npm outdated

# Update safely
npm update
npm audit fix

# Test thoroughly before deploying
```

---

## Cost Estimation

### Typical Monthly Costs

| Service | Tier | Cost |
|---------|------|------|
| Server (VPS) | 2GB RAM | $5-15 |
| Database (PostgreSQL) | Managed | $15-50 |
| Domain | .com | $10-15 |
| SSL Certificate | Let's Encrypt | Free |
| Backups/Storage | S3 | $1-10 |
| **Total** | | **$31-90** |

---

## Support & Troubleshooting

### Common Issues

**502 Bad Gateway**
- Backend not running: `pm2 logs`
- Database connection failed: Check DATABASE_URL

**Database Connection Timeout**
- Check if PostgreSQL is running
- Verify firewall rules
- Check pool settings

**High CPU Usage**
- Check PM2 logs: `pm2 logs`
- Analyze slow queries
- Optimize database indexes

---

**Last Updated:** April 2026  
**Recommended Stack:** Ubuntu 22.04 LTS, Node.js 18+, PostgreSQL 14+, Nginx
