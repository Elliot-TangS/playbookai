import { MainNav } from "@/components/main-nav";
import { UploadFlowSimulator } from "@/components/upload-flow-simulator";

export default function UploadPage() {
  return (
    <div className="min-h-screen bg-white">
      <MainNav active="upload" />

      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-12">
        <div className="space-y-1.5">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            Create a new world
          </h1>
          <p className="text-sm font-medium text-slate-500">
            Upload your source material. AI will compile it into a structured learning framework.
          </p>
        </div>

        <UploadFlowSimulator />
      </main>
    </div>
  );
}
