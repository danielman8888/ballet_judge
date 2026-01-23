# Ballet Variation Judge - Deployment Guide

## Table of Contents

1. [Deployment Options Overview](#deployment-options-overview)
2. [Prerequisites](#prerequisites)
3. [Option 1: Heroku Deployment (Easiest)](#option-1-heroku-deployment-easiest)
4. [Option 2: AWS Deployment (Production-Ready)](#option-2-aws-deployment-production-ready)
5. [Option 3: DigitalOcean Deployment (Cost-Effective)](#option-3-digitalocean-deployment-cost-effective)
6. [Option 4: Vercel + Railway (Modern Stack)](#option-4-vercel--railway-modern-stack)
7. [Post-Deployment Configuration](#post-deployment-configuration)
8. [Monitoring and Maintenance](#monitoring-and-maintenance)

---

## Deployment Options Overview

| Option | Best For | Difficulty | Monthly Cost | Setup Time |
|--------|----------|------------|--------------|------------|
| **Heroku** | Quick demos, MVPs | Easy | $25-50 | 30 min |
| **AWS** | Production, scalability | Advanced | $50-200 | 2-3 hours |
| **DigitalOcean** | Cost-effective production | Moderate | $30-80 | 1-2 hours |
| **Vercel + Railway** | Modern, serverless | Easy | $20-40 | 45 min |

**Recommendation**: Start with **Heroku** or **Vercel + Railway** for quick deployment, then migrate to AWS or DigitalOcean for production scale.

---

## Prerequisites

### Required Accounts
- [ ] GitHub account (you already have this)
- [ ] Cloud provider account (Heroku, AWS, DigitalOcean, or Vercel)
- [ ] Domain name (optional but recommended)

### Required Tools
```bash
# Install Heroku CLI (if using Heroku)
brew install heroku/brew/heroku  # macOS
# or download from https://devcenter.heroku.com/articles/heroku-cli

# Install AWS CLI (if using AWS)
brew install awscli  # macOS

# Install Docker (recommended for all options)
brew install docker  # macOS
```

### Environment Variables Needed
You'll need to set these for production:
- `JWT_SECRET` - Strong random string (generate with: `openssl rand -base64 32`)
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` - Database credentials
- `REDIS_HOST`, `REDIS_PORT` - Redis connection
- `AWS_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` - For video storage
- `EMAIL_HOST`, `EMAIL_USER`, `EMAIL_PASSWORD` - For password reset emails

---

## Option 1: Heroku Deployment (Easiest)

### Why Heroku?
- ✅ Easiest to set up
- ✅ Automatic SSL certificates
- ✅ Built-in PostgreSQL and Redis add-ons
- ✅ Git-based deployment
- ❌ More expensive at scale
- ❌ Dyno sleeping on free tier (no longer available)

### Step 1: Install Heroku CLI

```bash
# macOS
brew install heroku/brew/heroku

# Verify installation
heroku --version
```

### Step 2: Login to Heroku

```bash
heroku login
```

### Step 3: Create Heroku Apps

```bash
# Create app for backend
heroku create ballet-judge-api

# Create app for frontend
heroku create ballet-judge-web
```

### Step 4: Add PostgreSQL and Redis

```bash
# Add PostgreSQL (Essential plan - $5/month)
heroku addons:create heroku-postgresql:essential-0 -a ballet-judge-api

# Add Redis (Mini plan - $3/month)
heroku addons:create heroku-redis:mini -a ballet-judge-api

# Verify add-ons
heroku addons -a ballet-judge-api
```

### Step 5: Configure Environment Variables

```bash
# Set JWT secret
heroku config:set JWT_SECRET=$(openssl rand -base64 32) -a ballet-judge-api

# Set Node environment
heroku config:set NODE_ENV=production -a ballet-judge-api

# Set storage (use Heroku's ephemeral filesystem initially)
heroku config:set STORAGE_TYPE=local -a ballet-judge-api
heroku config:set STORAGE_PATH=/tmp/uploads -a ballet-judge-api

# Database and Redis are auto-configured by add-ons
```

### Step 6: Create Procfile for Backend

```bash
cat > Procfile << 'EOF'
web: npm run build && npm start
worker: node dist/workers/videoProcessor.js
EOF
```

### Step 7: Deploy Backend

```bash
# Add Heroku remote
heroku git:remote -a ballet-judge-api

# Deploy
git push heroku main

# Run database migrations
heroku run npm run migrate -a ballet-judge-api

# Scale worker dyno
heroku ps:scale worker=1 -a ballet-judge-api
```

### Step 8: Deploy Frontend

```bash
# Navigate to client directory
cd client

# Build the React app
npm run build

# Install serve globally
npm install -g serve

# Create a separate git repo for frontend
git init
git add .
git commit -m "Initial frontend commit"

# Add Heroku remote
heroku git:remote -a ballet-judge-web

# Create Procfile for frontend
echo "web: serve -s build -l \$PORT" > Procfile

# Deploy
git push heroku main
```

### Step 9: Configure Frontend API URL

```bash
# Set backend API URL in frontend
heroku config:set REACT_APP_API_URL=https://ballet-judge-api.herokuapp.com -a ballet-judge-web
```

### Step 10: Open Your App

```bash
heroku open -a ballet-judge-web
```

### Heroku Costs Estimate
- **Basic Plan**: ~$25/month
  - Web dyno: $7/month
  - Worker dyno: $7/month
  - PostgreSQL Essential: $5/month
  - Redis Mini: $3/month
  - Frontend dyno: $7/month

---

## Option 2: AWS Deployment (Production-Ready)

### Why AWS?
- ✅ Highly scalable
- ✅ Full control over infrastructure
- ✅ Best for production workloads
- ✅ Comprehensive services (S3, RDS, ElastiCache, etc.)
- ❌ More complex setup
- ❌ Requires DevOps knowledge

### Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                     CloudFront (CDN)                     │
│                  SSL/TLS Termination                     │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
┌───────▼────────┐      ┌────────▼─────────┐
│   S3 Bucket    │      │  Application     │
│   (Frontend)   │      │  Load Balancer   │
└────────────────┘      └────────┬─────────┘
                                 │
                    ┌────────────┴────────────┐
                    │                         │
          ┌─────────▼────────┐    ┌──────────▼─────────┐
          │   ECS/Fargate    │    │   ECS/Fargate      │
          │   (API Server)   │    │   (Worker)         │
          └─────────┬────────┘    └──────────┬─────────┘
                    │                        │
          ┌─────────┴────────────────────────┴─────────┐
          │                                             │
    ┌─────▼──────┐                            ┌────────▼────────┐
    │    RDS     │                            │  ElastiCache    │
    │ PostgreSQL │                            │     Redis       │
    └────────────┘                            └─────────────────┘
```

### Step 1: Set Up AWS Account

1. Create AWS account at https://aws.amazon.com
2. Set up billing alerts
3. Create IAM user with appropriate permissions

### Step 2: Install and Configure AWS CLI

```bash
# Install AWS CLI
brew install awscli

# Configure credentials
aws configure
# Enter: Access Key ID, Secret Access Key, Region (e.g., us-east-1)
```

### Step 3: Create RDS PostgreSQL Database

```bash
# Create database instance
aws rds create-db-instance \
  --db-instance-identifier ballet-judge-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username admin \
  --master-user-password YOUR_SECURE_PASSWORD \
  --allocated-storage 20 \
  --vpc-security-group-ids sg-XXXXXXXX \
  --backup-retention-period 7 \
  --publicly-accessible

# Wait for database to be available (5-10 minutes)
aws rds wait db-instance-available --db-instance-identifier ballet-judge-db

# Get database endpoint
aws rds describe-db-instances \
  --db-instance-identifier ballet-judge-db \
  --query 'DBInstances[0].Endpoint.Address' \
  --output text
```

### Step 4: Create ElastiCache Redis

```bash
# Create Redis cluster
aws elasticache create-cache-cluster \
  --cache-cluster-id ballet-judge-redis \
  --cache-node-type cache.t3.micro \
  --engine redis \
  --num-cache-nodes 1 \
  --security-group-ids sg-XXXXXXXX

# Get Redis endpoint
aws elasticache describe-cache-clusters \
  --cache-cluster-id ballet-judge-redis \
  --show-cache-node-info \
  --query 'CacheClusters[0].CacheNodes[0].Endpoint.Address' \
  --output text
```

### Step 5: Create S3 Bucket for Video Storage

```bash
# Create S3 bucket
aws s3 mb s3://ballet-judge-videos --region us-east-1

# Enable versioning
aws s3api put-bucket-versioning \
  --bucket ballet-judge-videos \
  --versioning-configuration Status=Enabled

# Set lifecycle policy (optional - delete old videos after 90 days)
cat > lifecycle.json << 'EOF'
{
  "Rules": [{
    "Id": "DeleteOldVideos",
    "Status": "Enabled",
    "Expiration": { "Days": 90 }
  }]
}
EOF

aws s3api put-bucket-lifecycle-configuration \
  --bucket ballet-judge-videos \
  --lifecycle-configuration file://lifecycle.json
```

### Step 6: Create ECR Repositories

```bash
# Create repository for backend
aws ecr create-repository --repository-name ballet-judge-api

# Create repository for worker
aws ecr create-repository --repository-name ballet-judge-worker

# Get login command
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin \
  ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com
```

### Step 7: Create Dockerfile for Backend

Create `Dockerfile` in project root:

```dockerfile
FROM node:18-alpine

# Install ffmpeg for video processing
RUN apk add --no-cache ffmpeg

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Expose port
EXPOSE 3000

# Start server
CMD ["npm", "start"]
```

### Step 8: Build and Push Docker Images

```bash
# Build backend image
docker build -t ballet-judge-api .

# Tag image
docker tag ballet-judge-api:latest \
  ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/ballet-judge-api:latest

# Push to ECR
docker push ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/ballet-judge-api:latest
```

### Step 9: Create ECS Cluster and Task Definitions

```bash
# Create ECS cluster
aws ecs create-cluster --cluster-name ballet-judge-cluster

# Create task definition (see task-definition.json below)
aws ecs register-task-definition --cli-input-json file://task-definition.json
```

Create `task-definition.json`:

```json
{
  "family": "ballet-judge-api",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "containerDefinitions": [{
    "name": "api",
    "image": "ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/ballet-judge-api:latest",
    "portMappings": [{
      "containerPort": 3000,
      "protocol": "tcp"
    }],
    "environment": [
      {"name": "NODE_ENV", "value": "production"},
      {"name": "PORT", "value": "3000"},
      {"name": "DB_HOST", "value": "YOUR_RDS_ENDPOINT"},
      {"name": "DB_PORT", "value": "5432"},
      {"name": "DB_NAME", "value": "ballet_judge"},
      {"name": "DB_USER", "value": "admin"},
      {"name": "REDIS_HOST", "value": "YOUR_REDIS_ENDPOINT"},
      {"name": "REDIS_PORT", "value": "6379"},
      {"name": "AWS_S3_BUCKET", "value": "ballet-judge-videos"},
      {"name": "STORAGE_TYPE", "value": "s3"}
    ],
    "secrets": [
      {"name": "DB_PASSWORD", "valueFrom": "arn:aws:secretsmanager:..."},
      {"name": "JWT_SECRET", "valueFrom": "arn:aws:secretsmanager:..."}
    ],
    "logConfiguration": {
      "logDriver": "awslogs",
      "options": {
        "awslogs-group": "/ecs/ballet-judge-api",
        "awslogs-region": "us-east-1",
        "awslogs-stream-prefix": "ecs"
      }
    }
  }]
}
```

### Step 10: Create Application Load Balancer

```bash
# Create load balancer
aws elbv2 create-load-balancer \
  --name ballet-judge-alb \
  --subnets subnet-XXXXXXXX subnet-YYYYYYYY \
  --security-groups sg-XXXXXXXX \
  --scheme internet-facing

# Create target group
aws elbv2 create-target-group \
  --name ballet-judge-targets \
  --protocol HTTP \
  --port 3000 \
  --vpc-id vpc-XXXXXXXX \
  --target-type ip \
  --health-check-path /health

# Create listener
aws elbv2 create-listener \
  --load-balancer-arn arn:aws:elasticloadbalancing:... \
  --protocol HTTP \
  --port 80 \
  --default-actions Type=forward,TargetGroupArn=arn:aws:elasticloadbalancing:...
```

### Step 11: Create ECS Service

```bash
aws ecs create-service \
  --cluster ballet-judge-cluster \
  --service-name ballet-judge-api-service \
  --task-definition ballet-judge-api \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-XXX,subnet-YYY],securityGroups=[sg-XXX],assignPublicIp=ENABLED}" \
  --load-balancers "targetGroupArn=arn:aws:elasticloadbalancing:...,containerName=api,containerPort=3000"
```

### Step 12: Deploy Frontend to S3 + CloudFront

```bash
# Build frontend
cd client
npm run build

# Create S3 bucket for frontend
aws s3 mb s3://ballet-judge-web

# Enable static website hosting
aws s3 website s3://ballet-judge-web \
  --index-document index.html \
  --error-document index.html

# Upload build files
aws s3 sync build/ s3://ballet-judge-web --delete

# Create CloudFront distribution
aws cloudfront create-distribution \
  --origin-domain-name ballet-judge-web.s3.amazonaws.com \
  --default-root-object index.html
```

### AWS Costs Estimate
- **Production Setup**: ~$100-200/month
  - RDS db.t3.micro: $15/month
  - ElastiCache cache.t3.micro: $12/month
  - ECS Fargate (2 tasks): $30/month
  - S3 storage: $5-20/month (depending on usage)
  - Data transfer: $10-50/month
  - CloudFront: $10-30/month
  - Load Balancer: $20/month

---

## Option 3: DigitalOcean Deployment (Cost-Effective)

### Why DigitalOcean?
- ✅ Simple pricing
- ✅ Good documentation
- ✅ Managed databases included
- ✅ More affordable than AWS
- ❌ Less services than AWS
- ❌ Smaller scale limits

### Step 1: Create DigitalOcean Account

1. Sign up at https://www.digitalocean.com
2. Add payment method
3. Get $200 credit for 60 days (new users)

### Step 2: Create Managed PostgreSQL Database

1. Go to Databases → Create Database
2. Select PostgreSQL 15
3. Choose plan: Basic ($15/month)
4. Select region closest to your users
5. Name: `ballet-judge-db`
6. Create database

### Step 3: Create Managed Redis

1. Go to Databases → Create Database
2. Select Redis
3. Choose plan: Basic ($15/month)
4. Name: `ballet-judge-redis`
5. Create database

### Step 4: Create Spaces (Object Storage)

1. Go to Spaces → Create Space
2. Name: `ballet-judge-videos`
3. Select region
4. Enable CDN
5. Create Space

### Step 5: Create App Platform Application

1. Go to App Platform → Create App
2. Connect GitHub repository
3. Select `ballet-judge` repository
4. Configure components:

**Backend Service:**
- Name: `api`
- Source Directory: `/`
- Build Command: `npm run build`
- Run Command: `npm start`
- HTTP Port: 3000
- Instance Size: Basic ($12/month)
- Environment Variables:
  ```
  NODE_ENV=production
  DB_HOST=${ballet-judge-db.HOSTNAME}
  DB_PORT=${ballet-judge-db.PORT}
  DB_NAME=${ballet-judge-db.DATABASE}
  DB_USER=${ballet-judge-db.USERNAME}
  DB_PASSWORD=${ballet-judge-db.PASSWORD}
  REDIS_HOST=${ballet-judge-redis.HOSTNAME}
  REDIS_PORT=${ballet-judge-redis.PORT}
  JWT_SECRET=<generate-random-string>
  AWS_S3_BUCKET=ballet-judge-videos
  AWS_ACCESS_KEY_ID=<spaces-key>
  AWS_SECRET_ACCESS_KEY=<spaces-secret>
  AWS_REGION=nyc3
  STORAGE_TYPE=s3
  ```

**Worker Service:**
- Name: `worker`
- Source Directory: `/`
- Build Command: `npm run build`
- Run Command: `node dist/workers/videoProcessor.js`
- Instance Size: Basic ($12/month)
- Same environment variables as API

**Frontend Static Site:**
- Name: `web`
- Source Directory: `/client`
- Build Command: `npm run build`
- Output Directory: `build`
- Environment Variables:
  ```
  REACT_APP_API_URL=${api.PUBLIC_URL}
  ```

6. Click "Create Resources"

### Step 6: Configure Custom Domain (Optional)

1. Go to Settings → Domains
2. Add your domain
3. Update DNS records at your registrar:
   ```
   A     @     <app-ip-address>
   CNAME www   <app-url>
   ```

### DigitalOcean Costs Estimate
- **Basic Plan**: ~$54/month
  - PostgreSQL Basic: $15/month
  - Redis Basic: $15/month
  - API Service: $12/month
  - Worker Service: $12/month
  - Frontend: Free (static site)
  - Spaces: $5/month (250GB included)

---

## Option 4: Vercel + Railway (Modern Stack)

### Why Vercel + Railway?
- ✅ Fastest deployment
- ✅ Excellent developer experience
- ✅ Automatic HTTPS
- ✅ Git-based deployments
- ✅ Generous free tiers
- ❌ Less control over infrastructure

### Step 1: Deploy Backend to Railway

1. Go to https://railway.app
2. Sign up with GitHub
3. Click "New Project"
4. Select "Deploy from GitHub repo"
5. Choose `ballet-judge` repository
6. Railway auto-detects Node.js app

**Add PostgreSQL:**
1. Click "New" → "Database" → "PostgreSQL"
2. Railway automatically sets `DATABASE_URL`

**Add Redis:**
1. Click "New" → "Database" → "Redis"
2. Railway automatically sets `REDIS_URL`

**Configure Environment Variables:**
```
NODE_ENV=production
JWT_SECRET=<generate-random-string>
STORAGE_TYPE=local
STORAGE_PATH=/tmp/uploads
```

**Add Custom Start Command:**
- Settings → Deploy → Start Command: `npm run build && npm start`

### Step 2: Deploy Frontend to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Navigate to client directory
cd client

# Deploy
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? Your account
# - Link to existing project? No
# - Project name? ballet-judge-web
# - Directory? ./
# - Override settings? No

# Set environment variable
vercel env add REACT_APP_API_URL production
# Enter your Railway backend URL

# Deploy to production
vercel --prod
```

### Step 3: Configure Custom Domain

**On Vercel:**
1. Go to Project Settings → Domains
2. Add your domain
3. Update DNS records

**On Railway:**
1. Go to Settings → Domains
2. Generate domain or add custom domain

### Vercel + Railway Costs Estimate
- **Hobby Plan**: ~$20/month
  - Railway Starter: $5/month (includes $5 credit)
  - Railway PostgreSQL: $5/month
  - Railway Redis: $5/month
  - Vercel Pro: $20/month (optional, free tier available)

---

## Post-Deployment Configuration

### 1. Run Database Migrations

```bash
# Heroku
heroku run npm run migrate -a ballet-judge-api

# AWS (via ECS exec)
aws ecs execute-command --cluster ballet-judge-cluster \
  --task TASK_ID --container api \
  --command "npm run migrate" --interactive

# DigitalOcean (via console)
# Use the App Platform console to run migrations

# Railway
# Use Railway CLI or dashboard console
```

### 2. Seed Initial Data

```bash
# Run seed script to populate variations library
heroku run npm run seed -a ballet-judge-api
```

### 3. Configure Email Service

Sign up for email service (choose one):
- **SendGrid**: Free tier (100 emails/day)
- **Mailgun**: Free tier (5,000 emails/month)
- **AWS SES**: $0.10 per 1,000 emails

Update environment variables:
```
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USER=apikey
EMAIL_PASSWORD=<your-api-key>
EMAIL_FROM=noreply@yourdomain.com
```

### 4. Set Up SSL/HTTPS

Most platforms provide automatic SSL:
- **Heroku**: Automatic with custom domains
- **AWS**: Use ACM (AWS Certificate Manager)
- **DigitalOcean**: Automatic with App Platform
- **Vercel**: Automatic

### 5. Configure CORS

Update CORS settings in `src/index.ts`:

```typescript
app.use(cors({
  origin: [
    'https://yourdomain.com',
    'https://www.yourdomain.com'
  ],
  credentials: true
}));
```

---

## Monitoring and Maintenance

### 1. Set Up Logging

**Heroku:**
```bash
heroku logs --tail -a ballet-judge-api
```

**AWS:**
- Use CloudWatch Logs
- Set up log groups for ECS tasks

**DigitalOcean:**
- Built-in logging in App Platform dashboard

**Railway:**
- Built-in logging in project dashboard

### 2. Set Up Error Tracking

Install Sentry for error tracking:

```bash
npm install @sentry/node
```

Configure in `src/index.ts`:

```typescript
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV
});
```

### 3. Set Up Uptime Monitoring

Use services like:
- **UptimeRobot**: Free (50 monitors)
- **Pingdom**: Paid
- **StatusCake**: Free tier available

### 4. Database Backups

**Heroku:**
- Automatic daily backups with PostgreSQL add-on
- Manual backup: `heroku pg:backups:capture -a ballet-judge-api`

**AWS:**
- RDS automatic backups (configured during setup)
- Manual snapshot: `aws rds create-db-snapshot`

**DigitalOcean:**
- Automatic daily backups included
- Manual backup via dashboard

**Railway:**
- Automatic backups included
- Manual backup via dashboard

### 5. Performance Monitoring

Install New Relic or Datadog:

```bash
npm install newrelic
```

### 6. Security Updates

```bash
# Check for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix

# Update dependencies
npm update
```

---

## Troubleshooting Common Issues

### Issue: Database Connection Fails

**Solution:**
1. Check database credentials in environment variables
2. Verify database is running and accessible
3. Check security group/firewall rules
4. Verify SSL requirements

### Issue: Video Processing Fails

**Solution:**
1. Check ffmpeg is installed in container
2. Verify Redis connection for job queue
3. Check worker dyno/service is running
4. Review worker logs for errors

### Issue: File Upload Fails

**Solution:**
1. Check S3/Spaces credentials
2. Verify bucket permissions
3. Check file size limits
4. Review CORS configuration

### Issue: Frontend Can't Connect to Backend

**Solution:**
1. Verify `REACT_APP_API_URL` is set correctly
2. Check CORS configuration in backend
3. Verify backend is running and accessible
4. Check browser console for errors

---

## Next Steps

After deployment:

1. **Test the Application**
   - Create a test account
   - Upload a sample video
   - Verify analysis completes
   - Check report generation

2. **Set Up Custom Domain**
   - Purchase domain from Namecheap, Google Domains, etc.
   - Configure DNS records
   - Enable SSL

3. **Configure Email**
   - Set up SendGrid or similar
   - Test password reset flow

4. **Monitor Performance**
   - Set up error tracking
   - Configure uptime monitoring
   - Review logs regularly

5. **Plan for Scale**
   - Monitor resource usage
   - Plan database scaling
   - Consider CDN for videos
   - Implement caching strategies

---

## Cost Summary

| Platform | Setup | Monthly | Best For |
|----------|-------|---------|----------|
| **Heroku** | Easy | $25-50 | Quick MVP |
| **AWS** | Hard | $100-200 | Production scale |
| **DigitalOcean** | Medium | $54 | Cost-effective production |
| **Vercel + Railway** | Easy | $20-40 | Modern stack, quick start |

---

## Support

For deployment help:
- Check platform documentation
- Review error logs
- Contact platform support
- Refer to this guide

**Good luck with your deployment!** 🚀

