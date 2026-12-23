# Brick Chess

A chess game for [Spawn](https://www.spawn.co/@jesterx/brick-chess) with a campaign, two themed sets, multiplayer, a computer opponent and hints. The [build room](https://www.spawn.co/@jesterx/brick-chess@dev) is where unpublished changes appear.

## Development

One checkout does everything. `./dev check` tests and compiles, `./dev preview` plays your files in a browser, `./dev ship` sends committed work on `main` to the build room, `./dev play` tests the build room by script, and `./dev publish "notes"` releases it to players. [AGENTS.md](AGENTS.md) has the short version for agents.

It needs [Bun](https://bun.sh) 1.5.0, the [GitHub CLI](https://cli.github.com) signed in, and Spawn's client with a builder account:

```sh
bun add -g https://www.spawn.co/agent/spawnco-client.tgz
spawn login
```

The engine data, audio and textures named by `cdn/` addresses live in Spawn's storage, not here.

## Deployments

Pull requests run chess tests. Every push to GitHub main that passes the tests compiles the game with Spawn, syncs changed game files to the build room and checks the resulting commit. The workflow excludes this README, .gitignore, .github and dev. Matching game trees skip the save. No forced push is used.

For a player release, open [Actions → Brick Chess](https://github.com/joexu22/brick-chess/actions/workflows/spawn.yml), choose **Run workflow** on **main**, select **Release this build to players** and enter the release notes. Leaving the checkbox off only updates the build room. The release is pinned to the verified Spawn commit. Revert a change on GitHub main to deploy a correction, then release it if needed.

The deploy job uses the Actions secret `SPAWN_TOKEN` and the Spawn Git username in `.github/ci/deploy.sh`. Only give trusted people write access. To rotate the secret after signing in as the builder, run `gh secret set SPAWN_TOKEN --repo joexu22/brick-chess < ~/.spawn/token`. The official client loader is checksum-pinned. If Spawn changes the archive, review the new loader and update the digest before deploying.

### Direct edits on Spawn

The deploy job stops if the build room has unrelated changes. To bring them back, configure the Spawn remote with the command below if needed. Fetch and review the diff, merge Spawn main into a working branch, retain the GitHub automation, resolve any conflicts and test. Preserve the merge ancestry when bringing that branch into GitHub main.

```sh
git remote add spawn https://git.spawn.co/@jesterx/brick-chess.git
git -c http.proactiveAuth=basic fetch spawn main
git diff HEAD FETCH_HEAD -- . ':!.github' ':!README.md' ':!.gitignore' ':!dev'
```

## Credits

See [CREDITS.md](CREDITS.md) for Stockfish and Leela network sources and [COPYING.txt](COPYING.txt) for the GPLv3 text. The engine conversion scripts are in `tools/`.
