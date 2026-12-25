import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOLS, DEPRECATED_ALIASES, CARD_ONLY, SIGNED_URL_UPLOADS } from '../scripts/mcp-tools.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const plugin = join(root, 'plugins', 'stronux');
const skillsDir = join(plugin, 'skills');
const skills = readdirSync(skillsDir);

test('69 known tools, 14 of them deprecated aliases', () => {
  assert.equal(TOOLS.size, 69);
  assert.equal(DEPRECATED_ALIASES.size, 14);
  for (const a of DEPRECATED_ALIASES) assert.ok(TOOLS.has(a), a);
});

test('the twelve skills exist (ten of Claude + get-started + files-from-folder)', () => {
  assert.deepEqual([...skills].sort(), ['audience', 'bundle', 'community', 'course', 'files-from-folder', 'get-started', 'guide', 'members', 'service', 'setup-offers', 'space-link', 'stats']);
});

test('frontmatter values parse as plain YAML scalars (else the skill loads with empty metadata)', () => {
  for (const s of skills) {
    const text = readFileSync(join(skillsDir, s, 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
    const fm = text.match(/^---\n([\s\S]*?)\n---\n/)[1];
    for (const line of fm.split('\n')) {
      const value = line.slice(line.indexOf(':') + 1).trim();
      // A plain scalar may not hold ": " or " #", nor start with an indicator character.
      assert.ok(!/: | #/.test(value), `${s}: "${line.slice(0, 40)}…" has ": " or " #" in an unquoted value`);
      assert.ok(!/^[-?:,[\]{}#&*!|>'"%@`]/.test(value), `${s}: value starts with a YAML indicator`);
    }
  }
});

test('directory scan: no skill uploads with curl or a PUT to a returned URL, and none names a signed-URL upload tool', () => {
  for (const s of skills) {
    const text = readFileSync(join(skillsDir, s, 'SKILL.md'), 'utf8');
    assert.ok(!/curl|--upload-file|upload_url|HTTP PUT/i.test(text), `${s}: upload command or upload_url`);
    for (const t of SIGNED_URL_UPLOADS) assert.ok(!text.includes('`' + t + '`'), `${s}: names ${t}`);
  }
});

test('frontmatter has only name and description', () => {
  for (const s of skills) {
    const text = readFileSync(join(skillsDir, s, 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
    const m = text.match(/^---\n([\s\S]*?)\n---\n/);
    assert.ok(m, `${s}: no frontmatter`);
    const keys = m[1].split('\n').filter((l) => /^[A-Za-z-]+:/.test(l)).map((l) => l.split(':')[0]);
    assert.deepEqual(keys, ['name', 'description'], s);
    assert.match(m[1], new RegExp(`^name: ${s}$`, 'm'));
  }
});

// Words in backticks that look like a tool but are fields, values or error codes.
const NOT_TOOLS = new Set([
  'publish_enabled', // whoami field
  'set_password', // email_sent value
  'invite_failed', 'mark_failed', 'publish_disabled', 'publish_needs_content', // error codes
  'mark_token', 'mark_token_other_academy', 'mark_token_too_old', // the token of list_feed_activity and its errors
  'add_image', 'add_video_link', 'replace_video_link', // ops of edit_cover_media
]);

test('tool names in backticks exist and none is a deprecated alias or card-only', () => {
  const toolLike = /^(whoami|(?:create|add|update|set|get|list|prepare|attach|publish|show|reorder|preview|invite|describe|edit|mark|reply|send|draft|open)_[a-z_]+|upload_file)$/;
  for (const s of skills) {
    const text = readFileSync(join(skillsDir, s, 'SKILL.md'), 'utf8');
    for (const [, name] of text.matchAll(/`([a-z_]+)`/g)) {
      if (!toolLike.test(name) || NOT_TOOLS.has(name)) continue;
      assert.ok(TOOLS.has(name), `${s}: unknown tool ${name}`);
      assert.ok(!DEPRECATED_ALIASES.has(name), `${s}: ${name} is a deprecated alias, use the new name`);
      assert.ok(!CARD_ONLY.has(name), `${s}: ${name} is only for the upload card`);
    }
  }
});

test('every current tool except aliases, card-only and signed-URL upload ones is covered by some skill', () => {
  const all = skills.map((s) => readFileSync(join(skillsDir, s, 'SKILL.md'), 'utf8')).join('\n');
  for (const t of TOOLS) {
    if (DEPRECATED_ALIASES.has(t) || CARD_ONLY.has(t) || SIGNED_URL_UPLOADS.has(t)) continue;
    assert.ok(all.includes('`' + t + '`'), `no skill names ${t}`);
  }
});

test('every skill carries the whoami and space_id rule; community marks with mark_token; no marked_read', () => {
  for (const s of skills) {
    const text = readFileSync(join(skillsDir, s, 'SKILL.md'), 'utf8');
    // get-started only calls whoami (no other tool), so it has no space_id to pass.
    assert.ok(text.includes('`whoami`') && (s === 'get-started' || text.includes('`space_id`')), `${s}: needs whoami and space_id`);
    assert.ok(!text.includes('marked_read'), `${s}: marked_read is gone`);
  }
  const community = readFileSync(join(skillsDir, 'community', 'SKILL.md'), 'utf8');
  assert.ok(community.includes('mark_feed_seen') && community.includes('mark_token'));
  const setup = readFileSync(join(skillsDir, 'setup-offers', 'SKILL.md'), 'utf8');
  for (const e of ['space_choice_required', 'space_not_connected', 'space_mismatch']) assert.ok(setup.includes(e), e);
});

test('tools that write to people need the yes: the skill shows the draft and sends person_confirmed', () => {
  const where = { send_nudge: 'members', create_feed_post: 'community', reply_in_feed: 'community', send_audience_email: 'audience' };
  for (const [tool, s] of Object.entries(where)) {
    const text = readFileSync(join(skillsDir, s, 'SKILL.md'), 'utf8');
    assert.ok(text.includes('`' + tool + '`'), `${s} names ${tool}`);
    assert.ok(text.includes('`person_confirmed: true`') || text.includes('`person_confirmed`'), `${s}: person_confirmed`);
    assert.match(text, /yes/i, `${s}: asks for the yes`);
  }
});

test('upgrade_url and plan prices are never shown', () => {
  for (const s of skills) {
    const text = readFileSync(join(skillsDir, s, 'SKILL.md'), 'utf8');
    for (const m of text.matchAll(/upgrade_url/g)) {
      assert.match(text.slice(Math.max(0, m.index - 20), m.index), /Never show `$/, `${s}: upgrade_url only in a "Never show" rule`);
    }
  }
});

test('forbidden words', () => {
  for (const s of skills) {
    const text = readFileSync(join(skillsDir, s, 'SKILL.md'), 'utf8');
    for (const w of ['delete_', 'remove_', 'unpublish', 'acceptOverage', 'isPublished', 'image_base64', 'base64']) {
      assert.ok(!text.includes(w), `${s}: contains ${w}`);
    }
  }
});

test('.mcp.json points to production with the public client', () => {
  const mcp = JSON.parse(readFileSync(join(plugin, '.mcp.json'), 'utf8'));
  const srv = mcp.mcpServers.stronux;
  assert.equal(srv.type, 'http');
  assert.equal(srv.url, 'https://stronux.com/api/mcp');
  assert.deepEqual(srv.oauth, { clientId: 'stronux-claude-prod', callbackPort: 47821 });
  assert.deepEqual(Object.keys(srv).sort(), ['oauth', 'type', 'url']);
});

test('nothing from a test environment ships in the repo', () => {
  // Patterns are built from pieces so this file does not trip itself.
  const banned = [['demo', '.stronux.com'].join(''), ['2ur8s3rhp028e4hc', '8rp9e0r4rp'].join(''), ['stag', 'ing'].join('')];
  const files = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.name === '.git' || e.name === 'node_modules') continue;
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else files.push(p);
    }
  };
  walk(root);
  for (const f of files) {
    const text = readFileSync(f, 'utf8').toLowerCase();
    for (const w of banned) assert.ok(!text.includes(w), `${f}: contains ${w}`);
  }
});

test('the plugin folder holds only the Claude files and the skills; the ChatGPT files live in chatgpt/', () => {
  assert.deepEqual(readdirSync(plugin).sort(), ['.claude-plugin', '.mcp.json', 'LICENSE', 'README.md', 'skills']);
  assert.deepEqual(readdirSync(join(root, 'chatgpt')).sort(), ['assets', 'chatgpt-exclude.txt', 'mcp.json', 'plugin.json']);
  for (const d of ['commands', 'agents', 'hooks', 'bin']) assert.ok(!existsSync(join(plugin, d)), d);
});

test('manifests', () => {
  const p = JSON.parse(readFileSync(join(plugin, '.claude-plugin', 'plugin.json'), 'utf8'));
  const m = JSON.parse(readFileSync(join(root, '.claude-plugin', 'marketplace.json'), 'utf8'));
  assert.equal(p.name, 'stronux');
  assert.equal(m.name, 'stronux');
  assert.equal(m.plugins[0].name, 'stronux');
  assert.equal(m.plugins[0].source, './plugins/stronux');
  assert.ok(!('version' in m.plugins[0]), 'version only in plugin.json');
});

test('directory listing fields (icon, URLs, version) and README/LICENSE in the plugin folder', () => {
  const p = JSON.parse(readFileSync(join(plugin, '.claude-plugin', 'plugin.json'), 'utf8'));
  assert.match(p.version, /^\d+\.\d+\.\d+$/);
  assert.equal(p.homepage, 'https://stronux.com/claude');
  assert.equal(p.documentationUrl, 'https://stronux.com/claude');
  assert.ok(existsSync(join(plugin, p.icon)), 'icon file exists');
  for (const k of ['supportUrl', 'privacyPolicyUrl', 'termsOfServiceUrl']) assert.match(p[k], /^https:\/\//, k);
  assert.ok(p.author && p.author.name);
  const readme = readFileSync(join(plugin, 'README.md'), 'utf8').replace(/```[\s\S]*?```/g, '');
  assert.ok(readme.split(/\s+/).filter(Boolean).length >= 40, 'README has 40+ words outside code blocks');
  assert.ok(existsSync(join(plugin, 'LICENSE')));
});
