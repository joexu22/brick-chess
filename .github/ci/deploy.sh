#!/usr/bin/env bash
# The game snapshot is separate from both the Actions checkout and the developer's clone.
set -euo pipefail
: "${SPAWN_TOKEN:?Add SPAWN_TOKEN to GitHub Actions secrets}"
: "${RUNNER_TEMP:?A fresh working directory is required}"
source_sha=$(git rev-parse HEAD)
stage=$(mktemp -d "$RUNNER_TEMP/brick-chess.XXXXXX")
game="$stage/game"
remote=https://git.spawn.co/@jesterx/brick-chess.git
export GIT_TERMINAL_PROMPT=0
git clone -q --no-local --no-checkout --no-tags . "$game"
cd "$game"
git remote set-url origin "$remote"
git config http.proactiveAuth basic
git config credential.helper ''
git config credential.https://git.spawn.co.helper '!f() { if test "$1" = get; then printf "username=jesterx_claude\npassword=%s\n" "$SPAWN_TOKEN"; fi; }; f'
git config user.name 'Brick Chess CI'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git fetch -q --no-tags origin refs/heads/main
base=$(git rev-parse FETCH_HEAD)
# Construct a game-only tree. GitHub automation never becomes a Spawn game file.
game_tree() (
  export GIT_INDEX_FILE="$stage/index"
  git read-tree "$1"
  git rm -q -r --cached --ignore-unmatch .github README.md .gitignore dev
  git write-tree
)
target=$(game_tree "$source_sha")
old=$(git rev-parse "$base^{tree}")
if [[ "$old" != "$target" ]] && ! git merge-base --is-ancestor "$base" "$source_sha"; then
  # Only advance our last verified deployment. Stop for concurrent builds or direct edits.
  prev=$(git log -1 --format=%s "$base" | sed -nE 's/^Brick Chess from GitHub ([0-9a-f]{40})$/\1/p')
  if [[ -z "$prev" ]] || ! git merge-base --is-ancestor "$prev" "$source_sha" || [[ "$(game_tree "$prev")" != "$old" ]]; then
    echo 'Spawn main changed independently. Import and review those edits on GitHub before deploying.' >&2
    exit 1
  fi
fi
git checkout -q --detach "$base"
git read-tree --reset -u "$target"
test "$(git write-tree)" = "$target"
spawn preview --check
if [[ "$old" != "$target" ]]; then
  git commit -qm "Brick Chess from GitHub $source_sha"
  test "$(git ls-remote origin refs/heads/main | cut -f1)" = "$base" || { echo "Spawn changed while compiling. Aborting." >&2; exit 1; }
  git push origin HEAD:refs/heads/main
else
  echo 'Spawn already has this game tree. No duplicate save.'
  git push --dry-run origin HEAD:refs/heads/main
fi
deployed=$(git rev-parse HEAD)
actual=$(git ls-remote origin refs/heads/main | cut -f1)
test "$actual" = "$deployed" || { echo 'Spawn main changed during deployment.' >&2; exit 1; }
echo "Verified Spawn main $deployed"
if [[ "${PUBLISH:-false}" == true ]]; then
  : "${RELEASE_NOTES:?Supply player-facing release notes}"
  spawn publish --commit "$deployed" --notes "$RELEASE_NOTES"
fi
