#!/bin/bash

# Script to push Ballet Variation Judge to GitHub
# Repository: https://github.com/danielman8888/ballet_judge.git

echo "================================================"
echo "Ballet Variation Judge - GitHub Push Script"
echo "================================================"
echo ""
echo "This script will push your code to GitHub."
echo "You'll need to authenticate with GitHub."
echo ""
echo "Options:"
echo "1. Use GitHub Personal Access Token (recommended)"
echo "2. Use GitHub CLI (if installed)"
echo ""
read -p "Enter your choice (1 or 2): " choice

if [ "$choice" = "1" ]; then
    echo ""
    echo "To create a Personal Access Token:"
    echo "1. Go to: https://github.com/settings/tokens"
    echo "2. Click 'Generate new token (classic)'"
    echo "3. Select 'repo' scope"
    echo "4. Copy the token"
    echo ""
    read -p "Enter your GitHub username: " username
    read -sp "Enter your Personal Access Token: " token
    echo ""
    
    # Push using token
    git push https://${username}:${token}@github.com/danielman8888/ballet_judge.git main
    
elif [ "$choice" = "2" ]; then
    echo ""
    echo "Using GitHub CLI..."
    gh auth login
    git push -u origin main
else
    echo "Invalid choice. Exiting."
    exit 1
fi

echo ""
echo "================================================"
echo "Push complete! Check your repository at:"
echo "https://github.com/danielman8888/ballet_judge"
echo "================================================"
