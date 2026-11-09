
import Experience from "@/components/sections/Experience";
import Footer from "@/components/sections/Footer";

export default function ExperiencePage() {
  return (
    <main className="min-h-screen bg-[#F9F5F0]">
      <div className="pt-32">
        <Experience eager />
      </div>
      <Footer />
    </main>
  );
}
