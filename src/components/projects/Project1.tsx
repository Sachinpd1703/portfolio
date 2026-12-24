// src/components/projects/Project1.tsx
import ProjectMediaPanel from "./ProjectMediaPanel";

export default function Project1() {
  return (
    <ProjectMediaPanel
      slotKey="project_1"
      title="Project 1: FocusFlow"
      className="flex h-auto min-h-[50vh] w-full flex-1 items-center justify-center border-b border-white/10 bg-[#17243e] px-4 py-12 md:p-6 md:motion-safe:h-full md:motion-safe:min-h-full md:motion-safe:border-r md:motion-safe:border-b-0"
    />
  );
}
