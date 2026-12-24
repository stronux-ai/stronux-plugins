import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync, cpSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOLS } from '../scripts/mcp-tools.mjs';
import { validate, zipFileList, excludedSkills, makeZip } from '../scripts/build-chatgpt-zip.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const plugin = join(root, 'plugins', 'stronux');
const chatgpt = join(root, 'chatgpt');
const skillsDir = join(plugin, 'skills');
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));

test('the ChatGPT package validates (draft mode allows demo_recording_url TODO)', () => {
  assert.deepEqual(validate(chatgpt, { allowDraft: true }), []);
});

test('mcp.json for ChatGPT points to production with one server and CIMD', () => {
  const mcp = readJson(join(chatgpt, 'mcp.json'));
  assert.deepEqual(Object.keys(mcp.mcpServers), ['stronux']);
  const s = mcp.mcpServers.stronux;
  assert.equal(s.type, 'streamable-http');
  assert.equal(s.url, 'https://stronux.com/api/mcp');
  assert.equal(s.extensions['com.openai'].auth.client.mode, 'cimd');
  assert.equal(s.extensions['com.openai'].auth.authorizationUrl, 'https://stronux.com/api/mcp/oauth/authorize');
  assert.equal(s.extensions['com.openai'].auth.tokenUrl, 'https://stronux.com/api/mcp/oauth/token');
  assert.ok(!('headers' in s));
});

test('plugin.json for ChatGPT keeps the field limits and the 5 + 3 test cases', () => {
  const oa = readJson(join(chatgpt, 'plugin.json')).extensions['com.openai'];
  const ui = oa.interface;
  assert.ok(ui.displayName.length <= 30 && ui.shortDescription.length <= 30 && ui.longDescription.length <= 4000);
  assert.ok(ui.defaultPrompt.length <= 3 && ui.defaultPrompt.every((p) => p.length <= 128));
  assert.equal(oa.review.test_cases.positive.length, 5);
  assert.equal(oa.review.test_cases.negative.length, 3);
  for (const c of oa.review.test_cases.positive) for (const tool of c.tools_triggered.split(",").map((x) => x.trim())) assert.ok(TOOLS.has(tool), tool);
});

test('validate rejects forbidden keys, bad limits, wrong case counts and unknown tools', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'stronux-plugin-'));
  try {
    cpSync(chatgpt, tmp, { recursive: true });
    const mutate = (fn) => {
      const p = readJson(join(chatgpt, 'plugin.json'));
      fn(p.extensions['com.openai'], p);
      writeFileSync(join(tmp, 'plugin.json'), JSON.stringify(p));
      return validate(tmp, { allowDraft: true }).join(' | ');
    };
    assert.deepEqual(validate(tmp, { allowDraft: true }), []);
    assert.deepEqual(validate(tmp), [], 'the real package builds without --allow-draft');
    {
      const p = readJson(join(chatgpt, 'plugin.json'));
      p.extensions['com.openai'].review.demo_recording_url = 'TODO';
      writeFileSync(join(tmp, 'plugin.json'), JSON.stringify(p));
      assert.match(validate(tmp).join(' | '), /demo_recording_url/, 'a TODO demo URL blocks a real build');
      assert.deepEqual(validate(tmp, { allowDraft: true }), []);
    }
    assert.match(mutate((o) => { o.interface.shortDescription = 'x'.repeat(31); }), /shortDescription/);
    assert.match(mutate((o) => { o.interface.displayName = 'x'.repeat(31); }), /displayName/);
    assert.match(mutate((o) => { o.interface.longDescription = 'x'.repeat(4001); }), /longDescription/);
    assert.match(mutate((o) => { o.interface.defaultPrompt = ['x'.repeat(129)]; }), /defaultPrompt/);
    assert.match(mutate((o) => { o.interface.defaultPrompt = ['a', 'b', 'c', 'd']; }), /defaultPrompt/);
    assert.match(mutate((o) => { o.review.test_cases.positive.pop(); }), /exactly 5/);
    assert.match(mutate((o) => { o.review.test_cases.negative.pop(); }), /exactly 3/);
    assert.match(mutate((o) => { o.review.test_cases.positive[0].tools_triggered = 'delete_course'; }), /unknown tool/);
    assert.match(mutate((o) => { o.review.test_cases.positive[0].tools_triggered = 'whoami, create_course'; }), /deprecated alias/);
    assert.match(mutate((o) => { o.review.test_cases.positive[0].tools_triggered = 'whoami, upload_file'; }), /card-only/);
    assert.match(mutate((o) => { o.review.test_credentials = {}; }), /test_credentials/);
    assert.match(mutate((o) => { o.review.reviewer_instructions = 'x'; }), /reviewer_instructions/);
    assert.match(mutate((o, p) => { p.apps = []; }), /apps/);
    assert.match(mutate((o, p) => { p.hooks = {}; }), /hooks/);
    writeFileSync(join(tmp, 'plugin.json'), readFileSync(join(chatgpt, 'plugin.json')));
    const m = readJson(join(chatgpt, 'mcp.json'));
    m.mcpServers.stronux.extensions['com.openai'].auth.clientSecret = 'x';
    writeFileSync(join(tmp, 'mcp.json'), JSON.stringify(m));
    assert.match(validate(tmp, { allowDraft: true }).join(' | '), /clientSecret/);
    delete m.mcpServers.stronux.extensions['com.openai'].auth.clientSecret;
    m.mcpServers.stronux.headers = { Authorization: 'x' };
    writeFileSync(join(tmp, 'mcp.json'), JSON.stringify(m));
    assert.match(validate(tmp, { allowDraft: true }).join(' | '), /headers/);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test('the ChatGPT ZIP list has only plugin.json, mcp.json, assets and the shared skills', () => {
  const files = zipFileList(chatgpt);
  assert.deepEqual(excludedSkills(chatgpt), ['files-from-folder']);
  assert.ok(files.includes('plugin.json') && files.includes('mcp.json') && files.includes('assets/logo.png'));
  assert.ok(files.includes('skills/get-started/SKILL.md'));
  for (const f of files) {
    assert.ok(/^(plugin\.json|mcp\.json|assets\/|skills\/)/.test(f), f);
    assert.ok(!f.startsWith('skills/files-from-folder'), f);
  }
  assert.equal(readdirSync(skillsDir).length - 1, files.filter((f) => f.endsWith('SKILL.md')).length);
});

test('shared skills name no client and no curl; files-from-folder is the only Claude-only skill', () => {
  for (const s of readdirSync(skillsDir)) {
    const text = readFileSync(join(skillsDir, s, 'SKILL.md'), 'utf8');
    if (s === 'files-from-folder') {
      assert.ok(/curl -X PUT/.test(text) && /\/mcp/.test(text), 'keeps the curl uploads and the Claude connection notes');
    } else {
      assert.ok(!/chatgpt|claude|\/mcp|curl/i.test(text), `${s}: shared skill names a client or curl`);
    }
  }
});

test('Claude keeps its upload steps: files-from-folder carries every upload tool and the others point to it', () => {
  const text = readFileSync(join(skillsDir, 'files-from-folder', 'SKILL.md'), 'utf8');
  for (const t of ['create_lesson_video_upload', 'get_lesson_video_status', 'prepare_material_upload', 'attach_material', 'prepare_guide_upload', 'prepare_image_upload', 'set_community_cover', 'set_course_image', 'set_offer_cover', 'edit_cover_media', 'create_space_link', 'set_cover_framing', 'get_cover', 'open_file_uploader']) {
    assert.ok(text.includes('`' + t + '`'), t);
  }
  for (const s of ['course', 'guide', 'service', 'bundle', 'space-link', 'setup-offers']) {
    assert.ok(readFileSync(join(skillsDir, s, 'SKILL.md'), 'utf8').includes('files-from-folder'), `${s} points to files-from-folder`);
  }
});

test('makeZip writes a readable archive', () => {
  const zip = makeZip([{ name: 'a.txt', data: Buffer.from('hello') }]);
  assert.equal(zip.readUInt32LE(0), 0x04034b50);
  assert.equal(zip.readUInt32LE(zip.length - 22), 0x06054b50);
});

test('.gitignore ignores dist/', () => {
  assert.match(readFileSync(join(root, '.gitignore'), 'utf8'), /^dist\/$/m);
});

// STR-5.2 (F2): what each request needs, and the skill that has to teach it. Each tool and field must be named in backticks there.
const REQUESTS = [
  { prompt: 'Pon este resumen y esta descripción a mi comunidad', skill: 'course', names: ['update_community', 'description', 'long_description'] },
  { prompt: 'Agrega estas 3 preguntas al curso 1', skill: 'course', names: ['get_community_structure', 'add_questions', 'section_id', 'ready: true', 'invalid_questions', 'questions_partially_saved'] },
  { prompt: 'Arma un paquete con la comunidad y el servicio 1 a 1', skill: 'bundle', names: ['list_offers', 'create_bundle', 'service_ids', 'not_a_service'] },
  { prompt: 'Pon este video de Vimeo en la lección 2', skill: 'course', names: ['get_community_structure', 'set_lesson_video_link', 'video_url'] },
  { prompt: 'Quién enseña la comunidad', skill: 'course', names: ['creator_name', 'creator_title', 'creator_bio'] },
];

test('each F2 request names its tools and fields in the skill that handles it', () => {
  for (const r of REQUESTS) {
    const text = readFileSync(join(skillsDir, r.skill, 'SKILL.md'), 'utf8');
    for (const n of r.names) assert.ok(text.includes('`' + n + '`'), `${r.prompt}: ${r.skill} does not name ${n}`);
  }
  const course = readFileSync(join(skillsDir, 'course', 'SKILL.md'), 'utf8');
  assert.match(course, /Ask who teaches it/, 'the creator is asked, never assumed (D3)');
  assert.match(course, /Never invent questions/, 'questions are never invented (D4)');
  assert.match(course, /creator photo is set in Stronux/, 'what the tools cannot do is said (D7)');
});

test('lesson videos are YouTube, Vimeo or Loom with video_url; no skill says YouTube only or sends youtube_url (D8)', () => {
  for (const s of readdirSync(skillsDir)) {
    const text = readFileSync(join(skillsDir, s, 'SKILL.md'), 'utf8');
    assert.ok(!text.includes('youtube_url'), `${s}: sends youtube_url`);
    assert.ok(!/YouTube (links? )?only/i.test(text), `${s}: says YouTube only`);
  }
  for (const s of ['course', 'files-from-folder', 'setup-offers', 'get-started']) {
    assert.match(readFileSync(join(skillsDir, s, 'SKILL.md'), 'utf8'), /YouTube, Vimeo or Loom/, s);
  }
  for (const s of ['course', 'files-from-folder', 'setup-offers']) {
    assert.ok(readFileSync(join(skillsDir, s, 'SKILL.md'), 'utf8').includes('`video_url`'), `${s}: video_url`);
  }
  const longDescription = readJson(join(chatgpt, 'plugin.json')).extensions['com.openai'].interface.longDescription;
  assert.ok(!/add YouTube links|add a YouTube link/.test(longDescription), 'the ChatGPT listing names the three hosts');
});

test('files-from-folder reads the community texts and the questions files (D5, D6)', () => {
  const text = readFileSync(join(skillsDir, 'files-from-folder', 'SKILL.md'), 'utf8');
  for (const f of ['resumen.md', 'descripcion.md', 'sobre-mi.md', 'preguntas.md', 'preguntas.csv']) assert.ok(text.includes('`' + f + '`'), f);
  for (const m of ['(correcta)', '(correct)', 'Por qué:', 'Why:']) assert.ok(text.includes(m), m);
});

test('service booking uses weekday 1-7 with 1 = Monday, as set_service_booking says', () => {
  const text = readFileSync(join(skillsDir, 'service', 'SKILL.md'), 'utf8');
  assert.match(text, /weekday 1-7, where 1 is Monday/);
  assert.ok(!/weekday 0-6/.test(text));
});
