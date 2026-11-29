#!/usr/bin/env bash
# Publishes ECHO to GitHub Pages at <site>/echo/ by committing the single-file
# build into the echo/ folder of the gh-pages branch. Everything else on
# gh-pages (PLAY ON at the site root) is left untouched.
# Run from anywhere: bash echo/scripts/deploy-pages.sh
set -euo pipefail

cd "$(dirname "$0")/.."
npm run build:artifact

SRC=$(git rev-parse --short HEAD)
BRANCH=$(git rev-parse --abbrev-ref HEAD)
WORK=$(mktemp -d)
trap 'git worktree remove --force "$WORK" >/dev/null 2>&1 || true; rm -rf "$WORK"' EXIT

if git ls-remote --exit-code --heads origin gh-pages >/dev/null; then
  git fetch origin gh-pages
  git worktree add --detach "$WORK" origin/gh-pages
else
  # First deploy in this repository: start an empty gh-pages branch.
  git worktree add --detach "$WORK"
  git -C "$WORK" checkout --orphan gh-pages-new
  git -C "$WORK" rm -rf --quiet . >/dev/null 2>&1 || true
  touch "$WORK/.nojekyll"
  git -C "$WORK" add .nojekyll
fi
mkdir -p "$WORK/echo"
cp dist-artifact/index.html "$WORK/echo/index.html"

cd "$WORK"
git add echo
if git diff --cached --quiet; then
  echo "Nothing changed; GitHub Pages already has this build."
  exit 0
fi
git commit -m "Deploy ECHO (build of $BRANCH @ $SRC)"
git push origin HEAD:gh-pages
REPO=$(git remote get-url origin | sed -E 's#(\.git)?$##; s#.*github\.com[:/]##')
echo "Deployed. Live in about a minute at https://${REPO%%/*}.github.io/${REPO#*/}/echo/"
