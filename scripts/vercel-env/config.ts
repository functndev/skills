import { array, decode, nullish, object, string } from './decode';
import type { Target } from './plan';

/**
 * Everything that belongs to one project; the rest of the tool is generic.
 * Templates are read relative to the working directory (the repository root).
 */
export type Config = {
  /** Vercel project id or name, as the API takes it. */
  project: string;
  /** What to call the project when talking to people. */
  projectName: string;
  /** The Vercel team (`team_…`); none for a personal account. */
  teamId: string | undefined;
  /** Template every target gets. */
  baseTemplate: string;
  /** Template with the overrides and additions of one target. */
  layerTemplate: (target: Target) => string;
};

type Linked = { project: string; projectName: string; orgId: string };

// What `vercel link` writes: one project per directory, or (`--repo`) a list.
const projectFile = object({
  projectId: string,
  orgId: string,
  projectName: nullish(string),
});
const repoFile = object({
  projects: array(
    object({ id: string, name: string, directory: string, orgId: string }),
  ),
});

/** The linked project of this directory, if `vercel link` was run. */
export const linkedProject = (files: {
  projectJson?: unknown;
  repoJson?: unknown;
}): Linked | undefined => {
  if (files.projectJson !== undefined) {
    const { projectId, orgId, projectName } = decode(
      projectFile,
      files.projectJson,
      '.vercel/project.json',
      'file',
    );
    return { project: projectId, projectName: projectName ?? projectId, orgId };
  }
  if (files.repoJson !== undefined) {
    const { projects } = decode(
      repoFile,
      files.repoJson,
      '.vercel/repo.json',
      'file',
    );
    const here =
      projects.find(({ directory }) => directory === '.') ??
      (projects.length === 1 ? projects[0] : undefined);
    return (
      here && { project: here.id, projectName: here.name, orgId: here.orgId }
    );
  }
  return undefined;
};

export const NOT_LINKED =
  'No Vercel project found. Run `vercel link` in this directory, or set VERCEL_PROJECT (and VERCEL_TEAM_ID for a team).';

/**
 * The project comes from the environment (`VERCEL_PROJECT`, `VERCEL_TEAM_ID`)
 * or else from `vercel link`; the template names are this tool's convention.
 */
export const resolveConfig = ({
  env,
  links,
}: {
  env: { project?: string; teamId?: string };
  links: { projectJson?: unknown; repoJson?: unknown };
}): Config => {
  const linked = linkedProject(links);
  const project = env.project || linked?.project;
  if (!project) {
    throw new Error(NOT_LINKED);
  }
  const orgId = env.teamId || linked?.orgId;
  return {
    project,
    projectName: env.project || linked?.projectName || project,
    teamId: orgId?.startsWith('team_') ? orgId : undefined,
    baseTemplate: 'vercel.tpl',
    layerTemplate: (target) => `vercel.${target}.tpl`,
  };
};
