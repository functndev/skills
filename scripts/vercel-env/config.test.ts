import { describe, expect, test } from 'bun:test';
import { NOT_LINKED, linkedProject, resolveConfig } from './config';

const projectJson = {
  projectId: 'prj_1',
  orgId: 'team_1',
  projectName: 'shop',
};
const repoJson = (projects: object[]) => ({ projects });
const entry = (name: string, directory: string) => ({
  id: `prj_${name}`,
  name,
  directory,
  orgId: 'team_1',
});

describe('linkedProject', () => {
  test('reads .vercel/project.json, falling back to the id as the name', () => {
    expect(linkedProject({ projectJson })).toEqual({
      project: 'prj_1',
      projectName: 'shop',
      orgId: 'team_1',
    });
    expect(
      linkedProject({ projectJson: { projectId: 'prj_1', orgId: 'team_1' } })
        ?.projectName,
    ).toBe('prj_1');
  });

  test('reads .vercel/repo.json: the project of this directory, or the only one', () => {
    expect(
      linkedProject({
        repoJson: repoJson([entry('a', 'apps/a'), entry('b', '.')]),
      })?.projectName,
    ).toBe('b');
    expect(
      linkedProject({ repoJson: repoJson([entry('only', 'web')]) })
        ?.projectName,
    ).toBe('only');
  });

  test('several projects and none of this directory: no answer', () => {
    expect(
      linkedProject({
        repoJson: repoJson([entry('a', 'apps/a'), entry('b', 'apps/b')]),
      }),
    ).toBeUndefined();
  });

  test('nothing linked: no answer', () => {
    expect(linkedProject({})).toBeUndefined();
  });

  test('a file that is not what vercel link writes says which one', () => {
    expect(() => linkedProject({ projectJson: { projectId: 1 } })).toThrow(
      '.vercel/project.json: file.projectId: expected a string, got number',
    );
  });
});

describe('resolveConfig', () => {
  test('uses the linked project and its team', () => {
    const config = resolveConfig({ env: {}, links: { projectJson } });
    expect(config).toMatchObject({
      project: 'prj_1',
      projectName: 'shop',
      teamId: 'team_1',
      baseTemplate: 'vercel.tpl',
    });
    expect(config.layerTemplate('preview')).toBe('vercel.preview.tpl');
  });

  test('the environment wins over the link', () => {
    const config = resolveConfig({
      env: { project: 'other', teamId: 'team_9' },
      links: { projectJson },
    });
    expect(config).toMatchObject({
      project: 'other',
      projectName: 'other',
      teamId: 'team_9',
    });
  });

  test('a personal account has no team id', () => {
    const config = resolveConfig({
      env: {},
      links: { projectJson: { ...projectJson, orgId: 'user_abc' } },
    });
    expect(config.teamId).toBeUndefined();
  });

  test('without a project it says how to get one', () => {
    expect(() => resolveConfig({ env: {}, links: {} })).toThrow(NOT_LINKED);
    expect(() =>
      resolveConfig({ env: { teamId: 'team_1' }, links: {} }),
    ).toThrow(NOT_LINKED);
  });
});
