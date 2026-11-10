import Link from "next/link";

export default function ProjectNotFound() {
  return (
    <div className="min-h-screen bg-[#F9F5F0] flex items-center justify-center">
      <h1 className="text-4xl font-semibold text-gray-800">Project not found</h1>
      <Link href="/" className="ml-4 text-blue-600 hover:underline">
        Go Home
      </Link>
    </div>
  );
}
