# How to Push to GitHub

Your code is ready to push! Follow these steps:

## Quick Method (Recommended)

### Step 1: Create a Personal Access Token

1. Go to: https://github.com/settings/tokens
2. Click **"Generate new token (classic)"**
3. Give it a name: `Ballet Judge Project`
4. Select scope: **Check "repo"** (full control of private repositories)
5. Click **"Generate token"**
6. **COPY THE TOKEN** (you won't see it again!)

### Step 2: Push Using the Token

Run this command in your terminal (replace `YOUR_TOKEN` with the token you copied):

```bash
git push https://danielman8888:YOUR_TOKEN@github.com/danielman8888/ballet_judge.git main
```

## Alternative: Use the Script

Run the interactive script I created:

```bash
./push-to-github.sh
```

## What's Being Pushed

- ✅ 52 files with 6,965 lines of code
- ✅ Complete authentication system
- ✅ Video analysis pipeline
- ✅ Database schema and models
- ✅ 47 passing tests
- ✅ Full documentation

## After Pushing

Your repository will be available at:
https://github.com/danielman8888/ballet_judge

## Troubleshooting

If you get "Permission denied":
- Make sure you created the token with "repo" scope
- Make sure you copied the entire token
- Try the script: `./push-to-github.sh`

If you prefer SSH:
1. Set up SSH keys: https://docs.github.com/en/authentication/connecting-to-github-with-ssh
2. Run: `git remote set-url origin git@github.com:danielman8888/ballet_judge.git`
3. Run: `git push -u origin main`
