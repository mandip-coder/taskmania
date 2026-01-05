import { getProjects } from "@/actions/projects";
import { ProjectsList } from "@/components/projects/ProjectsList";

export default async function ProjectsPage() {
  const result = await getProjects();
  const projects = result.success && result.data ? result.data : [];

  return <ProjectsList initialProjects={projects} />;
}
