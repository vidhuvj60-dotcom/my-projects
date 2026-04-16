import { Link, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Builder from './pages/Builder';
import Logs from './pages/Logs';

function App() {
  return (
    <div className="min-h-screen">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <h1 className="text-lg font-semibold">Mini Workflow Automation</h1>
          <nav className="flex gap-3 text-sm">
            <Link className="rounded bg-slate-100 px-3 py-1 hover:bg-slate-200" to="/">
              Dashboard
            </Link>
            <Link className="rounded bg-slate-100 px-3 py-1 hover:bg-slate-200" to="/builder">
              Builder
            </Link>
            <Link className="rounded bg-slate-100 px-3 py-1 hover:bg-slate-200" to="/logs">
              Logs
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/builder" element={<Builder />} />
          <Route path="/logs" element={<Logs />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
