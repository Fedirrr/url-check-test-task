import { JobCreateForm } from '../features/jobs/components/JobCreateForm';
import { JobList } from '../features/jobs/components/JobList';
import { JobDetails } from '../features/jobs/components/JobDetails';

export function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-gray-900">
      <header className="border-b border-gray-200 bg-white px-6 py-4">
        <h1 className="text-lg font-semibold text-gray-900">URL Checker</h1>
      </header>

      <div className="flex h-[calc(100vh-57px)]">
        <aside className="w-[420px] shrink-0 border-r border-gray-200 bg-white flex flex-col gap-6 p-4 overflow-y-auto">
          <div>
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              New job
            </h2>
            <JobCreateForm />
          </div>

          <div>
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Jobs
            </h2>
            <JobList />
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-6">
          <JobDetails />
        </main>
      </div>
    </div>
  );
}
