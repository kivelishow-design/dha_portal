#!/bin/bash
set -e

echo "=========================================="
echo "DHA Portal - GitHub Deployment"
echo "=========================================="
echo ""

# Check if git is initialized
if [ ! -d .git ]; then
    echo "[1/5] Initializing git repository..."
    git init
else
    echo "[1/5] Git repository already initialized"
fi

# Configure git
echo "[2/5] Configuring git..."
git config user.email "deploy@dha.go.ke"
git config user.name "DHA Deploy"

# Add all files
echo "[3/5] Adding files to git..."
git add .

# Commit
echo "[4/5] Committing changes..."
git commit -m "DHA Portal - Auth, Email flows, File uploads, and UI improvements" || echo "Nothing to commit"

# Add remote and push
echo "[5/5] Pushing to GitHub..."
git remote remove origin 2>/dev/null || true
git remote add origin https://OmanwaKinanga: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@github.com/OmanwaKinanga/PortalDha.git

# Try pushing to main branch first, then master
git push -u origin main 2>/dev/null || git push -u origin master 2>/dev/null || git push -u origin HEAD:main

echo ""
echo "=========================================="
echo "GitHub Push Complete!"
echo "=========================================="
echo ""
echo "Repository: https://github.com/OmanwaKinanga/PortalDha"
echo ""
