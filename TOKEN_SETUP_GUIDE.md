# GitHub Token Setup Guide

## The Issue

Your current token doesn't have the necessary permissions to push code. We need to create a new token with the correct scopes.

## Step-by-Step: Create a New Token

### 1. Go to GitHub Token Settings
Visit: https://github.com/settings/tokens

### 2. Click "Generate new token (classic)"
- Click the dropdown next to "Generate new token"
- Select **"Generate new token (classic)"**

### 3. Configure the Token

**Name:** `Ballet Judge Push Token`

**Expiration:** Choose your preference (30 days, 60 days, 90 days, or No expiration)

**Select scopes - THIS IS CRITICAL:**
- ✅ **repo** (Check the main "repo" checkbox - this will check all sub-items)
  - ✅ repo:status
  - ✅ repo_deployment
  - ✅ public_repo
  - ✅ repo:invite
  - ✅ security_events

**DO NOT select:**
- ❌ workflow
- ❌ write:packages
- ❌ delete:packages
- ❌ admin:org
- ❌ etc.

### 4. Generate and Copy
- Scroll to bottom and click **"Generate token"**
- **IMMEDIATELY COPY THE TOKEN** (you won't see it again!)
- The token will start with `ghp_` or `github_pat_`

### 5. Provide the Token
Paste the new token here in the chat, and I'll push your code immediately!

## Alternative: Manual Push

If you prefer to push manually:

```bash
# Use the new token in the URL
git push https://YOUR_NEW_TOKEN@github.com/danielman8888/ballet_judge.git main
```

## Why This Matters

The token needs these permissions:
- **Read** repository metadata
- **Write** to push commits
- **Create** branches and tags

Your current token likely only has read permissions, which is why we're getting "Permission denied" errors.

---

**Ready?** Create the new token and paste it here! 🚀
