import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';

const owner = '00000000-0000-0000-0000-000000000001';
const applicant = '00000000-0000-0000-0000-000000000002';
const secondApplicant = '00000000-0000-0000-0000-000000000003';
let db;

async function signIn(id) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${id}', false); set role authenticated;`);
}

const project = {
  id: 'transaction-test', title: 'Transaction Test', pitch: 'Test publication', description: 'Test',
  creator_name: 'Owner', creator_avatar: '', banner_gradient: 'from-black to-neutral-800',
  category: 'Other', tech_stack: ['React'], github_url: '', help_needed: { collaborate: true },
};
const role = { id: 'test-role', role_name: 'Developer', description: 'Build', skills_needed: ['React'] };
const task = { id: 'test-task', title: 'Write docs', difficulty: 'easy', link: '' };

async function publish(data, roles, issues) {
  await db.query('select public.publish_project($1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb)', [
    JSON.stringify(data), JSON.stringify(roles), JSON.stringify(issues), '[]',
  ]);
}

describe('database collaboration workflows', () => {
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`
      create role anon;
      create role authenticated;
      create schema auth;
      create table auth.users (id uuid primary key, raw_user_meta_data jsonb, raw_app_meta_data jsonb);
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
      $$;
      grant usage on schema auth to anon, authenticated;
    `);
    const schema = await readFile(new URL('../../supabase/schema.sql', import.meta.url), 'utf8');
    await db.exec(schema);
    // Schema must support repeat installation on an existing database.
    await db.exec(schema);
    await db.query(
      'insert into auth.users values ($1, $4, $5), ($2, $4, $5), ($3, $4, $5)',
      [owner, applicant, secondApplicant, '{}', '{}'],
    );
  }, 30000);

  afterAll(async () => { await db?.close(); });

  it('rolls back a partial publication and permits a valid retry', async () => {
    await signIn(owner);
    await expect(publish(project, [role], [{ ...task, difficulty: 'invalid' }])).rejects.toThrow();
    expect((await db.query('select id from public.projects where id = $1', [project.id])).rows).toEqual([]);
    await publish(project, [role], [task]);
    expect((await db.query('select id from public.open_roles where project_id = $1', [project.id])).rows).toEqual([{ id: role.id }]);
  });

  it('restricts reviews to owners and fills the role atomically', async () => {
    for (const [id, applicationId] of [[applicant, 'app-one'], [secondApplicant, 'app-two']]) {
      await signIn(id);
      await db.query(`insert into public.collaborator_applications
        (id, project_id, project_title, role_name, applicant_id, applicant_name, applicant_contact, message)
        values ($1, $2, 'Transaction test', 'Developer', $3, 'Applicant', 'contact', 'I can help')`,
      [applicationId, project.id, id]);
    }
    await expect(db.query("select public.review_application('app-two', 'approved')")).rejects.toThrow();
    await signIn(owner);
    await db.query("select public.review_application('app-one', 'approved')");
    const result = await db.query('select id, status from public.collaborator_applications where project_id = $1 order by id', [project.id]);
    expect(result.rows).toEqual([{ id: 'app-one', status: 'approved' }, { id: 'app-two', status: 'declined' }]);
    expect((await db.query('select status from public.open_roles where id = $1', [role.id])).rows).toEqual([{ status: 'filled' }]);
  });

  it('claims a starter task only once and allows the owner to mark it merged', async () => {
    await signIn(applicant);
    await db.query('select public.claim_starter_task($1)', [task.id]);
    await signIn(secondApplicant);
    await expect(db.query('select public.claim_starter_task($1)', [task.id])).rejects.toThrow();
    await signIn(owner);
    const { rows } = await db.query("update public.contribute_issues set status = 'merged' where id = $1 returning status", [task.id]);
    expect(rows).toEqual([{ status: 'merged' }]);
  });
});
