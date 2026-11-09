
import Toolkit from "@/components/sections/Toolkit";
import Footer from "@/components/sections/Footer";

export default function ToolkitPage() {
  return (
    <main className="min-h-screen bg-[#F9F5F0]">
      <div className="pt-32">
        <Toolkit />
      </div>
      <Footer eager />
    </main>
  );
}
