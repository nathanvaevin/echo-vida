#!/usr/bin/env bash
# Publishes a preview of the site to GitHub Pages.
#
# Builds the site for https://<owner>.github.io/<repository>/ and pushes the
# result to the `gh-pages` branch of the `origin` remote, replacing what was
# there. The preview is marked "noindex" so search engines leave it alone.
#
#   npm run deploy:pages
set -euo pipefail
cd "$(dirname "$0")/.."

remote=$(git remote get-url origin)
slug=$(printf '%s' "$remote" | sed -E 's#^(git@github\.com:|https://github\.com/)##; s#\.git$##')
owner=${slug%%/*}
repo=${slug##*/}
name=$(git config user.name)
email=$(git config user.email)

SITE_URL="https://${owner}.github.io" BASE_PATH="/${repo}" PUBLIC_NOINDEX=true npm run build
touch dist/.nojekyll
find dist -name .DS_Store -delete

cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git -c user.name="$name" -c user.email="$email" commit -q -m "Deploy preview $(date -u +%Y-%m-%dT%H:%MZ)"
git push -q -f "$remote" gh-pages
rm -rf .git

echo "Published to https://${owner}.github.io/${repo}/ (allow a minute for GitHub to update)"
