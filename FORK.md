# This fork

This checkout is a personal fork of [TheOrcDev/orc-blood](https://github.com/TheOrcDev/orc-blood). `origin` is the fork. `upstream` is the original repository.

The version number in `cli/package.json` stays the one upstream last released. `orc upgrade` then tells engines apart by commit history.

Your own changes belong in this file. Leave `CHANGELOG.md` for what upstream releases.

## Changes in this fork

- Agent notes in `AGENTS.md` and `skills/orc-blood/SKILL.md` now cover the 0.1.1 looks guide, the build cache, and updating a game from this fork. `tools/sync-upstream.mjs` merges `upstream/main` and does not push.
- Standard gamepad: the page maps the first pad onto the actions a game already has, and a game that exports `orc_sticks` also gets analog stick values on `kit.Moves`. Contract version stays 1. A game keeps its own `engine/` until `orc upgrade`.

## Make a change

1. Work on a feature branch and merge it into `main`.
2. Put new engine packages in a top-level folder of their own, such as `extras/`, and list that folder in `workspace.blood`. `orc` takes packages from the folders named there, so upstream's `packages/` can stay untouched. `packages/` itself is copied from elsewhere and must not be edited by hand.
3. Put browser-side additions in new files under `cli/web/`, and change `cli/web/main.js` as little as possible.
4. Write here what the change is, and anything a game has to do differently.

## Pull in upstream

```sh
node tools/sync-upstream.mjs
```

The script stops if there are uncommitted changes or the checkout is not on `main`. It fetches `upstream` and its tags, lists what is new, and merges `upstream/main` into `main`. It does not push. If the merge has conflicts, resolve them and commit the merge yourself.

After a successful sync, run `node cli/orc.mjs doctor --install` in case the Blood version changed. Then test, and push `main` to `origin`.

## Update a game

A game keeps the engine copy in its own `engine/` folder until you upgrade it.

```sh
node cli/orc.mjs upgrade PATH-TO-GAME
node cli/orc.mjs upgrade PATH-TO-GAME --yes
```

Then run `orc check` in that game.
