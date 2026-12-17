// Optional: checks the database rules on a throwaway Postgres on your own computer.
// It never touches your real Supabase project.
//
//   npm install --no-save embedded-postgres@17.12.0-beta.19 pg
//   npm run test:db        (or: node supabase/tests/permissions.test.mjs)
//
// It builds a tiny imitation of Supabase (the anon/authenticated roles and
// auth.uid()), runs the migration, then acts as different people to prove who
// can see and change what. Expect "0 failed" at the end.

import EmbeddedPostgres from 'embedded-postgres';
import pg from 'pg';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const db = new EmbeddedPostgres({ databaseDir: path.join(os.tmpdir(), `petal-pgtest-${Date.now()}`), user: 'postgres', password: 'pw', port: 5544, persistent: false });
await db.initialise();
await db.start();
const c = new pg.Client({ host: 'localhost', port: 5544, user: 'postgres', password: 'pw', database: 'postgres' });
await c.connect();

// --- a tiny imitation of Supabase: roles, auth schema, auth.uid(), and the OLD permissive defaults ---
await c.query(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
  grant usage on schema public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
`);
for (const file of ['0001_petal_and_post.sql', '0002_sending.sql', '0003_inbox.sql', '0004_garden.sql', '0005_capsules.sql']) {
  await c.query(fs.readFileSync(new URL(`../migrations/${file}`, import.meta.url), 'utf8'));
}
console.log('migration ran');

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => { cond ? pass++ : fail++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name} ${extra}`); };
const as = async (who, sql, params) => {
  await c.query('reset role'); await c.query(`select set_config('request.jwt.claim.sub', $1, false)`, [who?.id ?? '']);
  await c.query(`set role ${who ? 'authenticated' : 'anon'}`);
  try { return { rows: (await c.query(sql, params)).rows }; } catch (e) { return { error: e.message }; } finally { await c.query('reset role'); }
};
const signup = async (meta) => {
  try { return (await c.query(`insert into auth.users (email, raw_user_meta_data) values ('x@y', $1) returning id`, [meta])).rows[0]; }
  catch (e) { return { error: e.message }; }
};

const alice = await signup({ username: 'Alice_1', display_name: 'Alice' });
const bob = await signup({ username: 'bob' });
const carol = await signup({ username: 'carol' });
ok('sign-up creates a lowercase profile', (await c.query(`select username from public.profiles where id=$1`, [alice.id])).rows[0]?.username === 'alice_1');
ok('sign-up with a bad username is refused', !!(await signup({ username: 'x' })).error);
ok('sign-up with a taken username is refused', !!(await signup({ username: 'bob' })).error);

let r = await as(null, `select public.username_available('alice_1') a, public.username_available('dana') b, public.username_available('Bad Name') c`);
ok('visitors can check usernames', r.rows?.[0].a === false && r.rows[0].b === true && r.rows[0].c === false, JSON.stringify(r));
r = await as(null, `select * from public.profiles`); ok('visitors cannot list profiles', !!r.error, r.error);
r = await as(null, `select count(*)::int n from public.flowers`); ok('visitors can read flowers', r.rows?.[0].n === 12);
r = await as(null, `select * from public.bouquets`); ok('visitors cannot read bouquets', !!r.error);
r = await as(null, `select public.handle_new_user()`); ok('nobody can call the sign-up trigger function', !!r.error);

const flowers = JSON.stringify([{ id: 'a', type: 'rose', variant: 'blush', x: 300, y: 558, rotation: 0, scale: 1.6 }]);
const wrap = JSON.stringify({ paper: 'airmail', ribbon: { style: 'bow', color: 'spruce' } });
r = await as(alice, `insert into public.bouquets (title, flower_data, wrapping_data) values ('For Bob', $1, $2) returning id, sender_id`, [flowers, wrap]);
ok('alice can save a draft, owned by her', r.rows?.[0].sender_id === alice.id, r.error ?? '');
const draft = r.rows?.[0].id;
r = await as(alice, `insert into public.bouquets (sender_id, flower_data, wrapping_data) values ($3, $1, $2)`, [flowers, wrap, bob.id]);
ok('alice cannot save a bouquet as bob', !!r.error, r.error);
r = await as(alice, `insert into public.bouquets (flower_data, wrapping_data, sent_at) values ($1, $2, now())`, [flowers, wrap]);
ok('alice cannot mark a new bouquet as sent', !!r.error, r.error);
r = await as(alice, `insert into public.bouquets (flower_data, wrapping_data) values ('[]', $1)`, [wrap]);
ok('an empty bouquet is refused', !!r.error, r.error);
r = await as(alice, `insert into public.bouquets (title, flower_data, wrapping_data) values (repeat('a', 61), $1, $2)`, [flowers, wrap]);
ok('a 61-character title is refused', !!r.error);

r = await as(bob, `select * from public.bouquets`); ok("bob cannot see alice's draft", r.rows?.length === 0);
r = await as(bob, `update public.bouquets set title = 'mine now' where id = $1 returning id`, [draft]); ok("bob cannot edit alice's draft", r.rows?.length === 0);
r = await as(bob, `delete from public.bouquets where id = $1 returning id`, [draft]); ok("bob cannot delete alice's draft", r.rows?.length === 0);
r = await as(alice, `update public.bouquets set title = 'For Bob, again' where id = $1 returning title`, [draft]); ok('alice can edit her draft', r.rows?.[0]?.title === 'For Bob, again');
r = await as(alice, `update public.bouquets set sent_at = now() where id = $1`, [draft]); ok('alice cannot set sent_at herself (Phase 5 does it safely)', !!r.error, r.error);
r = await as(alice, `update public.bouquets set is_opened = true where id = $1`, [draft]); ok('alice cannot set is_opened', !!r.error);

r = await as(alice, `update public.profiles set display_name = 'Alice R' where id = $1 returning display_name`, [alice.id]); ok('alice can change her display name', r.rows?.[0]?.display_name === 'Alice R');
r = await as(alice, `update public.profiles set username = 'queen' where id = $1`, [alice.id]); ok('alice cannot change her username', !!r.error, r.error);
r = await as(alice, `update public.profiles set display_name = 'hacked' where id = $1 returning id`, [bob.id]); ok("alice cannot edit bob's profile", r.rows?.length === 0);
r = await as(alice, `insert into public.profiles (id, username) values (gen_random_uuid(), 'fake')`); ok('nobody can insert profiles directly', !!r.error);
r = await as(bob, `select username from public.profiles order by username`); ok('signed-in people can look each other up', r.rows?.length === 3);

// pretend Phase 5 sent the draft to bob
await c.query(`update public.bouquets set recipient_id = $1, sent_at = now(), message = 'hi' where id = $2`, [bob.id, draft]);
r = await as(alice, `update public.bouquets set title = 'changed after sending' where id = $1 returning id`, [draft]); ok('a sent bouquet can no longer be edited', r.rows?.length === 0);
r = await as(alice, `delete from public.bouquets where id = $1 returning id`, [draft]); ok('a sent bouquet can no longer be deleted', r.rows?.length === 0);
r = await as(bob, `insert into public.saved_bouquets (bouquet_id, note) values ($1, 'from alice') returning user_id`, [draft]); ok('bob can save a bouquet sent to him', r.rows?.[0]?.user_id === bob.id, r.error ?? '');
r = await as(carol, `insert into public.saved_bouquets (bouquet_id) values ($1)`, [draft]); ok("carol cannot save a bouquet that isn't hers", !!r.error, r.error);
r = await as(carol, `select * from public.saved_bouquets`); ok("carol cannot see bob's garden", r.rows?.length === 0);
r = await as(bob, `select * from public.bouquets`); ok('bob still cannot read the bouquet table directly (recipients get a safe view in Phase 6)', r.rows?.length === 0);


// ---------------- Phase 5: sending ----------------
const draftFor = async (who, extra = {}) => {
  const r = await as(who, `insert into public.bouquets (title, message, sender_signature, flower_data, wrapping_data) values ($3, $4, $5, $1, $2) returning id, share_token`,
    [flowers, wrap, extra.title ?? 'For you', 'message' in extra ? extra.message : 'Hello there', extra.signature ?? 'Alice']);
  return r.rows?.[0];
};
let d = await draftFor(alice);
r = await as(alice, `select * from public.send_bouquet($1, 'Bob', false)`, [d.id]);
ok('alice can send a draft to bob (username is not case-sensitive)', r.rows?.[0]?.recipient_username === 'bob' && !!r.rows[0].link_token, r.error ?? '');
const sentToBob = d;
r = await as(alice, `select * from public.send_bouquet($1, 'bob', false)`, [d.id]); ok('the same bouquet cannot be sent twice', /already been sent/.test(r.error ?? ''), r.error);
d = await draftFor(alice);
r = await as(bob, `select * from public.send_bouquet($1, 'carol', false)`, [d.id]); ok("bob cannot send alice's draft", /could not be found/.test(r.error ?? ''), r.error);
r = await as(alice, `select * from public.send_bouquet($1, 'nobody_here', false)`, [d.id]); ok('sending to an unknown username explains why', /Nobody has the username @nobody_here/.test(r.error ?? ''), r.error);
r = await as(alice, `select * from public.send_bouquet($1, 'alice_1', false)`, [d.id]); ok('alice cannot send to herself', /yourself/.test(r.error ?? ''), r.error);
const noMsg = await draftFor(alice, { message: null });
r = await as(alice, `select * from public.send_bouquet($1, 'bob', false)`, [noMsg.id]); ok('a bouquet without a message cannot be sent', /write a message/.test(r.error ?? ''), r.error);
r = await as(null, `select * from public.send_bouquet($1, 'bob', false)`, [d.id]); ok('visitors cannot send', !!r.error, r.error);

r = await as(alice, `select * from public.send_bouquet($1, null, true)`, [d.id]);
ok('alice can send anonymously as a link only', r.rows?.[0]?.recipient_username === null && !!r.rows[0].link_token, r.error ?? '');
const anonToken = r.rows?.[0]?.link_token;
r = await as(null, `select * from public.get_shared_bouquet($1)`, [anonToken]);
ok('a visitor with the link can open it', r.rows?.length === 1 && r.rows[0].title === 'For you', r.error ?? '');
ok('the link hides an anonymous sender (no name, no signature)', r.rows?.[0]?.sender_name === null && r.rows?.[0]?.signature === null);
r = await as(null, `select * from public.get_shared_bouquet($1)`, [sentToBob.share_token]);
ok('a named bouquet shows who sent it', r.rows?.[0]?.sender_name === 'Alice R' && r.rows[0].signature === 'Alice', JSON.stringify(r.rows?.[0]?.sender_name));
const stillDraft = await draftFor(alice);
r = await as(null, `select * from public.get_shared_bouquet($1)`, [stillDraft.share_token]); ok('a draft cannot be opened by link', r.rows?.length === 0);
r = await as(null, `select * from public.get_shared_bouquet(gen_random_uuid())`); ok('a made-up link finds nothing', r.rows?.length === 0);
r = await as(alice, `select b.id, p.username from public.bouquets b join public.profiles p on p.id = b.recipient_id where b.id = $1`, [sentToBob.id]);
ok('alice can see who she sent it to', r.rows?.[0]?.username === 'bob', r.error ?? '');
r = await as(bob, `insert into public.saved_bouquets (bouquet_id) values ($1) returning id`, [sentToBob.id]); ok('bob can keep the bouquet alice sent him', r.rows?.length === 1, r.error ?? '');

// ---------------- Phase 6: the inbox ----------------
const anonToBob = await draftFor(alice, { title: 'Secret', signature: 'Alice' });
await as(alice, `select * from public.send_bouquet($1, 'bob', true)`, [anonToBob.id]);
r = await as(bob, `select * from public.get_inbox()`);
const named = r.rows?.find((x) => x.id === sentToBob.id);
const secret = r.rows?.find((x) => x.id === anonToBob.id);
ok('bob sees all three bouquets sent to him in his inbox', r.rows?.length === 3, r.error ?? JSON.stringify(r.rows?.map((x) => x.title)));
ok('a named bouquet shows the sender in the inbox', named?.sender_name === 'Alice R' && named?.sender_username === 'alice_1');
ok('an anonymous bouquet hides name, username and signature in the inbox', secret && secret.sender_name === null && secret.sender_username === null && secret.signature === null);
ok('the inbox knows which bouquets bob kept', named?.is_kept === true && secret?.is_kept === false);
ok('the recipient never learns the letter_data recipient field', named && !('recipient' in (named.letter_data ?? {})));
r = await as(carol, `select * from public.get_inbox()`); ok("carol's inbox is empty (she can't see bob's)", r.rows?.length === 0);
r = await as(null, `select * from public.get_inbox()`); ok('visitors have no inbox', !!r.error);
r = await as(bob, `select public.unread_count() n`); ok('bob has 3 unopened', r.rows?.[0]?.n === 3, JSON.stringify(r.rows));
r = await as(carol, `select public.mark_opened($1) ok`, [sentToBob.id]); ok("carol cannot open bob's envelope", r.rows?.[0]?.ok === null);
r = await as(alice, `select public.mark_opened($1) ok`, [sentToBob.id]); ok('the sender cannot mark it opened either', r.rows?.[0]?.ok === null);
r = await as(bob, `select public.mark_opened($1) ok`, [sentToBob.id]); ok('bob can open his envelope', r.rows?.[0]?.ok === true);
r = await as(bob, `select public.unread_count() n`); ok('then bob has 2 unopened', r.rows?.[0]?.n === 2);
r = await as(bob, `select is_opened from public.get_inbox($1)`, [sentToBob.id]); ok('get_inbox(id) returns just that one, marked opened', r.rows?.length === 1 && r.rows[0].is_opened === true);
const later = await draftFor(alice, { title: 'Later' });
await as(alice, `select * from public.send_bouquet($1, 'bob', false)`, [later.id]);
await c.query(`update public.bouquets set scheduled_at = now() + interval '3 days' where id = $1`, [later.id]);
r = await as(bob, `select id from public.get_inbox()`); ok('a bouquet scheduled for later stays hidden', !r.rows?.some((x) => x.id === later.id));
r = await as(bob, `select public.unread_count() n`); ok('and does not count as unread yet', r.rows?.[0]?.n === 2);
r = await as(bob, `select public.mark_opened($1) ok`, [later.id]); ok('and cannot be opened early', r.rows?.[0]?.ok === null);

// ---------------- Phase 7: the Forever Garden ----------------
r = await as(bob, `select id from public.get_garden()`);
ok('unopened envelopes stay out of the garden until opened', r.rows?.length === 1 && r.rows[0].id === sentToBob.id, r.error ?? JSON.stringify(r.rows));
await as(bob, `select public.mark_opened($1)`, [anonToBob.id]);
await as(bob, `select public.mark_opened($1)`, [draft]);
r = await as(bob, `select * from public.get_garden()`);
const gNamed = r.rows?.find((x) => x.id === sentToBob.id);
const gSecret = r.rows?.find((x) => x.id === anonToBob.id);
ok("bob's garden holds what he received (not the one scheduled for later)", r.rows?.length === 3 && !r.rows.some((x) => x.id === later.id), r.error ?? JSON.stringify(r.rows?.map((x) => x.title)));
ok('received bouquets are marked received, with the sender', gNamed?.kind === 'received' && gNamed?.other_username === 'alice_1');
ok('anonymous senders stay anonymous in the garden', gSecret && gSecret.other_name === null && gSecret.other_username === null && gSecret.signature === null);
ok("a recipient doesn't get the private link token", gNamed?.share_token === null);
ok('his earlier keep shows as a favourite', gNamed?.is_favourite === true && gSecret?.is_favourite === false);
r = await as(alice, `select * from public.get_garden()`);
ok("alice's garden holds what she sent, with who she sent it to", r.rows?.some((x) => x.id === sentToBob.id && x.kind === 'sent' && x.other_username === 'bob'), r.error ?? '');
ok('her garden leaves out unsent drafts', !r.rows?.some((x) => x.id === stillDraft.id));
ok('she gets the link token for bouquets she sent', !!r.rows?.find((x) => x.id === sentToBob.id)?.share_token);
r = await as(bob, `select public.set_garden_note($1, '  The winter Asha got me through.  ') n`, [anonToBob.id]);
ok('bob can write a note (trimmed)', r.rows?.[0]?.n === 'The winter Asha got me through.', r.error ?? '');
r = await as(bob, `select note, is_favourite from public.get_garden($1)`, [anonToBob.id]);
ok('writing a note also makes it a favourite', r.rows?.[0]?.note === 'The winter Asha got me through.' && r.rows[0].is_favourite === true);
r = await as(bob, `select public.set_garden_note($1, 'Changed my mind') n`, [anonToBob.id]);
r = await as(bob, `select note from public.get_garden($1)`, [anonToBob.id]); ok('bob can change his note', r.rows?.[0]?.note === 'Changed my mind');
r = await as(alice, `select note from public.get_garden($1)`, [anonToBob.id]); ok("alice can't read bob's note on her bouquet", r.rows?.[0]?.note === null);
r = await as(carol, `select public.set_garden_note($1, 'mine')`, [anonToBob.id]); ok("carol can't write notes on bouquets that aren't hers", /isn't in your garden/.test(r.error ?? ''), r.error);
r = await as(bob, `select public.set_garden_note($1, repeat('x', 501))`, [anonToBob.id]); ok('notes over 500 characters are refused', /500/.test(r.error ?? ''), r.error);
r = await as(bob, `select public.set_garden_note($1, 'early')`, [later.id]); ok("bob can't note a bouquet before it arrives", !!r.error, r.error);
r = await as(null, `select * from public.get_garden()`); ok('visitors have no garden', !!r.error);

// ---------------- Phase 8: message capsules ----------------
const cap = await draftFor(alice, { title: 'Open on your birthday' });
r = await as(alice, `select * from public.send_bouquet($1, 'carol', false, now() - interval '1 hour')`, [cap.id]);
ok('a capsule cannot be scheduled in the past', /few minutes from now/.test(r.error ?? ''), r.error);
r = await as(alice, `select * from public.send_bouquet($1, 'carol', false, now() + interval '2 years')`, [cap.id]);
ok('a capsule cannot be scheduled more than a year ahead', /a year ahead/.test(r.error ?? ''), r.error);
r = await as(alice, `select * from public.send_bouquet($1, 'carol', false, now() + interval '10 days')`, [cap.id]);
ok('alice can schedule a capsule for carol', r.rows?.[0]?.recipient_username === 'carol' && new Date(r.rows[0].arrives_on) > new Date(Date.now() + 9 * 864e5), r.error ?? '');
r = await as(carol, `select id from public.get_inbox()`); ok("the capsule isn't in carol's inbox yet", !r.rows?.some((x) => x.id === cap.id));
r = await as(carol, `select public.unread_count() n`); ok('and her unread count ignores it', r.rows?.[0]?.n === 0, JSON.stringify(r.rows));
r = await as(null, `select * from public.get_shared_bouquet($1)`, [cap.share_token]);
ok('its link is sealed: no title, flowers or message yet', r.rows?.[0]?.is_sealed === true && r.rows[0].title === null && r.rows[0].flower_data === null && r.rows[0].message === null, r.error ?? '');
ok('a sealed link still says who it is from and when it opens', r.rows?.[0]?.sender_name === 'Alice R' && !!r.rows[0].opens_on);
r = await as(alice, `select id from public.get_garden() where id = $1`, [cap.id]); ok('the capsule is in alice’s garden as sent', r.rows?.length === 1);
await c.query(`update public.bouquets set scheduled_at = now() - interval '1 minute' where id = $1`, [cap.id]); // time passes…
r = await as(carol, `select id from public.get_inbox()`); ok('once its day comes, it arrives in carol’s inbox', r.rows?.some((x) => x.id === cap.id));
r = await as(carol, `select public.unread_count() n`); ok('and counts as unread', r.rows?.[0]?.n === 1);
r = await as(null, `select title, is_sealed from public.get_shared_bouquet($1)`, [cap.share_token]); ok('and the link opens', r.rows?.[0]?.is_sealed === false && r.rows[0].title === 'Open on your birthday');

console.log(`\n${pass} passed, ${fail} failed`);
await c.end(); await db.stop();
process.exit(fail ? 1 : 0);
