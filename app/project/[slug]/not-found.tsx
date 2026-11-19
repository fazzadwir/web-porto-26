import NotFoundView from "@/components/ui/NotFoundView";

export default function ProjectNotFound() {
  return (
    <NotFoundView
      title="Project not found."
      description="This project doesn't exist or is no longer published. Take a look at my other work instead."
    />
  );
}
