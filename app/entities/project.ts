interface Project {
  id: number;
  authId: number;
  repoGithubId: number;
  repoFullName: string;
  branch: string;
  deployCommand: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ProjectForm {
  id: number;
  repoGithubId: string;
  repoFullName: string;
  branch: string;
  deployCommand: string;
  active: boolean;
}

interface CreateProjectResult {
  project: Project;
  webhookSecret: string;
}

const initialProject: Project = {
  id: -1,
  authId: 0,
  repoGithubId: 0,
  repoFullName: "",
  branch: "main",
  deployCommand: "",
  active: true,
  createdAt: "",
  updatedAt: "",
};

const initialProjectForm: ProjectForm = {
  id: -1,
  repoGithubId: "",
  repoFullName: "",
  branch: "main",
  deployCommand: "",
  active: true,
};

export { initialProject, initialProjectForm };
export type { Project, ProjectForm, CreateProjectResult };
