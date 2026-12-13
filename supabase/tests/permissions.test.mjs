// Optional: checks the database rules on a throwaway Postgres on your own computer.
// It never touches your real Supabase project.
//
//   npm install --no-save embedded-postgres@17.12.0-beta.19 pg
//   node supabase/tests/permissions.test.mjs
//
// It builds a tiny imitation of Supabase (the anon/authenticated roles and
// auth.uid()), runs the migration, then acts as different people to prove who
// can see and change what. Expect "30 passed, 0 failed".

import EmbeddedPostgres from 'embedded-postgres';
import pg from 'pg';
import fs from 'node:fs';

const db = new EmbeddedPostgres({ databaseDir: './.pgtest-data', user: 'postgres', password: 'pw', port: 5544, persistent: false });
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
await c.query(fs.readFileSync(new URL('../migrations/0001_petal_and_post.sql', import.meta.url), 'utf8'));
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

console.log(`\n${pass} passed, ${fail} failed`);
await c.end(); await db.stop();
process.exit(fail ? 1 : 0);
