import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const section = readme.slice(
  readme.indexOf('### The nightly copy and the restore drill'),
  readme.indexOf('## Where things are'),
);
const plist = /```xml\n([\s\S]*?)```/.exec(section)?.[1] ?? '';

test('the README names the iCloud off-host folder and the steps that install the job', () => {
  assert.match(section, /Library\/Mobile Documents\/com~apple~CloudDocs\/NERV-backups\/blueprints\//);
  assert.match(section, /F-003-T04/);
  assert.match(section, /F-003-T05/);
});

test('the README launchd job runs the backup command nightly and is well-formed', () => {
  assert.match(plist, /<key>Label<\/key><string>io\.brajesh31-dev\.schemforge-backup<\/string>/);
  assert.match(plist, /<string>src\/backup-cli\.ts<\/string>\s*<string>backup<\/string>/);
  assert.match(plist, /<key>StartCalendarInterval<\/key>/);
  assert.match(plist, /NERV-backups\/blueprints/);
  assert.doesNotMatch(plist, /\/path\/to\/off-host-folder/);
  const opened = plist.match(/<(dict|array)>/g) ?? [];
  const closed = plist.match(/<\/(dict|array)>/g) ?? [];
  assert.equal(opened.length, closed.length);
});
