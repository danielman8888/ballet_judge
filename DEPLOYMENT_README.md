# Quick Deployment Guide

This guide will help you deploy Ballet Variation Judge quickly using the easiest methods.

## 🚀 Fastest Options

### Option 1: Heroku (Recommended for Beginners)

**Time: 30 minutes | Cost: ~$25/month**

1. **Install Heroku CLI**
   ```bash
   brew install heroku/brew/heroku  # macOS
   ```

2. **Run the deployment script**
   ```bash
   chmod +x deploy-heroku.sh
   ./deploy-heroku.sh
   ```

3. **Follow the prompts** - the script handles everything!

### Option 2: Railway (Modern & Easy)

**Time: 15 minutes | Cost: ~$20/month**

1. **Go to** https://railway.app
2. **Sign up** with GitHub
3. **Click** "New Project" → "Deploy from GitHub repo"
4. **Select** your `ballet_judge` repository
5. **Add databases:**
   - Click "New" → "Database" → "PostgreSQL"
   - Click "New" → "Database" → "Redis"
6. **Done!** Railway auto-deploys on every push

### Option 3: Vercel (Frontend) + Railway (Backend)

**Time: 20 minutes | Cost: ~$20/month**

**Backend on Railway:**
1. Follow Railway steps above

**Frontend on Vercel:**
1. Install Vercel CLI: `npm install -g vercel`
2. Navigate to client: `cd client`
3. Deploy: `vercel`
4. Set API URL: `vercel env add REACT_APP_API_URL`
5. Deploy to production: `vercel --prod`

## 📋 What You Need

Before deploying, gather:

- [ ] GitHub account (you have this)
- [ ] Cloud provider account (Heroku/Railway/Vercel)
- [ ] Credit card (for paid services)
- [ ] Domain name (optional)

## 🔧 Environment Variables

You'll need to set these (most platforms auto-generate database URLs):

**Required:**
- `JWT_SECRET` - Generate with: `openssl rand -base64 32`
- `NODE_ENV` - Set to `production`

**Auto-configured by platforms:**
- `DATABASE_URL` or `DB_*` variables
- `REDIS_URL` or `REDIS_*` variables

**Optional (for full features):**
- `AWS_S3_BUCKET` - For video storage (use local storage initially)
- `EMAIL_*` - For password reset emails

## 🎯 After Deployment

1. **Test the app:**
   - Create an account
   - Upload a test video
   - Verify analysis works

2. **Set up custom domain** (optional)
   - Purchase domain from Namecheap, Google Domains, etc.
   - Add DNS records in your platform dashboard

3. **Configure email** (optional)
   - Sign up for SendGrid (free tier: 100 emails/day)
   - Add email environment variables

## 📚 Detailed Guides

For detailed instructions, see:
- **DEPLOYMENT_GUIDE.md** - Complete guide for all platforms
- **SETUP.md** - Local development setup

## 🆘 Need Help?

**Common Issues:**

1. **"Build failed"**
   - Check build logs in platform dashboard
   - Verify all dependencies are in package.json
   - Ensure TypeScript compiles: `npm run build`

2. **"Database connection failed"**
   - Verify database is created and running
   - Check environment variables are set correctly
   - Review connection string format

3. **"Video processing fails"**
   - Ensure ffmpeg is installed (included in Dockerfile)
   - Check Redis connection for job queue
   - Verify worker process is running

**Get Support:**
- Check platform documentation
- Review error logs in dashboard
- Refer to DEPLOYMENT_GUIDE.md for troubleshooting

## 💰 Cost Comparison

| Platform | Monthly Cost | Setup Difficulty | Best For |
|----------|--------------|------------------|----------|
| **Railway** | $20 | ⭐ Easy | Quick start |
| **Heroku** | $25-50 | ⭐⭐ Easy | Traditional deployment |
| **Vercel + Railway** | $20-40 | ⭐ Easy | Modern stack |
| **DigitalOcean** | $54 | ⭐⭐⭐ Medium | Cost-effective production |
| **AWS** | $100-200 | ⭐⭐⭐⭐⭐ Hard | Enterprise scale |

## 🎉 You're Ready!

Choose your platform and start deploying. The automated scripts and platform integrations make it easy!

**Questions?** Check DEPLOYMENT_GUIDE.md for detailed instructions.
