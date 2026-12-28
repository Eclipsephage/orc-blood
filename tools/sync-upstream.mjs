#!/usr/bin/env node
// Brings this fork of ORC BLOOD up to date with the original repository, without pushing.
// Usage: node tools/sync-upstream.mjs
// Stops when there are uncommitted changes, when the checkout is not on main, or when the merge has conflicts.
// A merge keeps the commit history that orc upgrade uses to tell which engine is newer.
// It never pushes: look, test, then push main yourself.
// Exit code: 0 all right, 1 not.
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const MAIN = 'main';
const UPSTREAM = 'upstream';
const UPSTREAM_MAIN = `${UPSTREAM}/${MAIN}`;
const root = path.join(import.meta.dirname, '..');
const stop = (why) => { console.error(`sync-upstream: ${why}`); process.exit(1); };
const git = (...a) => {
  const r = spawnSync('git', ['-C', root, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
  return r.status === 0 ? (r.stdout ?? '').trim() : null;
};

if (git('status', '--porcelain')) stop('there are changes that are not committed. Commit them or put them away first');
const branch = git('rev-parse', '--abbrev-ref', 'HEAD');
if (branch !== MAIN) stop(`this checkout is on ${branch ?? 'no branch'}, not ${MAIN}`);
if (!git('remote', 'get-url', UPSTREAM)) stop(`there is no remote named ${UPSTREAM}. Add it with: git remote add ${UPSTREAM} https://github.com/TheOrcDev/orc-blood.git`);

if (git('fetch', UPSTREAM, '--tags') === null) stop(`git could not fetch ${UPSTREAM}`);
const incoming = git('log', '--oneline', `HEAD..${UPSTREAM_MAIN}`);
if (incoming === null) stop(`git could not list what is new on ${UPSTREAM_MAIN}`);
if (!incoming) {
  console.log(`main is already up to date with ${UPSTREAM_MAIN}.`);
  process.exit(0);
}

console.log(`New on ${UPSTREAM_MAIN}:\n${incoming}`);
const merge = spawnSync('git', ['-C', root, 'merge', '--no-edit', UPSTREAM_MAIN], { encoding: 'utf8', maxBuffer: 1 << 28 });
if (merge.status !== 0) {
  const conflicts = git('diff', '--name-only', '--diff-filter=U') ?? '';
  console.error((merge.stdout ?? '') + (merge.stderr ?? ''));
  if (conflicts) stop(`the merge has conflicts in:\n${conflicts}\nResolve them, commit the merge, then push main when you are ready`);
  stop('git could not merge. Look at the message above, mend what it names, and run this again');
}

console.log(`Merged ${UPSTREAM_MAIN} into main. This script does not push.`);
console.log('If the Blood version changed, run: node cli/orc.mjs doctor --install');
console.log('Then, in each game you want to move forward: orc upgrade, orc upgrade --yes, then orc check.');
console.log('When main is good: git push origin main');
