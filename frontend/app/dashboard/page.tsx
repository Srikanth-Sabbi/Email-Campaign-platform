import { AppSidebar } from "@/components/app-sidebar";

export default function DashboardPage() {
  return (
    <main className="flex min-h-screen bg-gray-50">
      <AppSidebar />
      <section className="flex-1 p-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="mt-2 text-sm text-gray-600">Phase 1 foundation complete. Module pages are added in upcoming phases.</p>
      </section>
    </main>
  );
}
