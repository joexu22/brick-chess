# Brick Chess

A chess game for [Spawn](https://www.spawn.co/@jesterx/brick-chess) with a campaign, two themed sets, multiplayer, a computer opponent and hints. The [build room](https://www.spawn.co/@jesterx/brick-chess@dev) is where unpublished changes appear.

## Development

Use this GitHub checkout for changes. The Spawn checkout can have its own work in progress. The models and rules are source files here. The engine data, audio and textures referenced by their Spawn CDN names live in Spawn storage.

Install Bun 1.5.0. The rules and computer tests need no login or dependencies.

```sh
bun test ./.github/ci/chess.test.js
```

To compile and play the actual game, use a separate checkout of the Spawn world with a builder account. The GitHub repository also contains automation that the game should not load.

```sh
bun add -g https://www.spawn.co/agent/spawnco-client.tgz
spawn login
git clone --config http.proactiveAuth=basic https://git.spawn.co/@jesterx/brick-chess.git brick-chess-preview
cd brick-chess-preview
spawn preview --check
spawn preview
```

## Deployments

Pull requests run chess tests. Every push to GitHub main that passes the tests compiles the game with Spawn, syncs changed game files to the build room and checks the resulting commit. The workflow excludes this README, .gitignore and .github. Matching game trees skip the save. No forced push is used.

For a player release, open [Actions → Brick Chess](https://github.com/joexu22/brick-chess/actions/workflows/spawn.yml), choose **Run workflow** on **main**, select **Release this build to players** and enter the release notes. Leaving the checkbox off only updates the build room. The release is pinned to the verified Spawn commit. Revert a change on GitHub main to deploy a correction, then release it if needed.

The deploy job uses the Actions secret `SPAWN_TOKEN` and the Spawn Git username in `.github/ci/deploy.sh`. Only give trusted people write access. To rotate the secret after signing in as the builder, run `gh secret set SPAWN_TOKEN --repo joexu22/brick-chess < ~/.spawn/token`. The official client loader is checksum-pinned. If Spawn changes the archive, review the new loader and update the digest before deploying.

### Direct edits on Spawn

The deploy job stops if the build room has unrelated changes. To bring them back, configure the Spawn remote with the command below if needed. Fetch and review the diff, merge Spawn main into a working branch, retain the GitHub automation, resolve any conflicts and test. Preserve the merge ancestry when bringing that branch into GitHub main.

```sh
git remote add spawn https://git.spawn.co/@jesterx/brick-chess.git
git -c http.proactiveAuth=basic fetch spawn main
git diff HEAD FETCH_HEAD -- . ':!.github' ':!README.md' ':!.gitignore'
```

## Credits

See [CREDITS.md](CREDITS.md) for Stockfish and Leela network sources and [COPYING.txt](COPYING.txt) for the GPLv3 text. The engine conversion scripts are in `tools/`.
