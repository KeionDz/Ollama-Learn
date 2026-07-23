import { Sidebar } from "@/components/layout/Sidebar";

export default function CourseLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-[1400px] gap-0 px-0 sm:px-6">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 border-r border-border lg:block">
        <Sidebar />
      </aside>
      <main className="min-w-0 flex-1 px-5 py-10 sm:px-10">
        <div className="mx-auto max-w-3xl">{children}</div>
      </main>
    </div>
  );
}
