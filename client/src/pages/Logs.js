import { useEffect, useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:4000';

function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`${API_URL}/logs`);
      setLogs(response.data);
    } catch (err) {
      setError(err.message || 'Failed to load logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  return (
    <section>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Execution Logs</h2>
        <button className="rounded bg-slate-800 px-3 py-2 text-white" type="button" onClick={loadLogs}>
          Refresh
        </button>
      </div>

      {error && <p className="mb-3 rounded bg-red-100 px-3 py-2 text-red-700">{error}</p>}
      {loading ? (
        <p>Loading logs...</p>
      ) : logs.length === 0 ? (
        <p className="rounded border border-dashed p-6 text-center text-slate-500">No execution logs yet.</p>
      ) : (
        <div className="space-y-4">
          {logs.map((log) => (
            <div key={log.id} className="rounded border bg-white p-4 shadow-sm">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-medium">{log.workflowName}</h3>
                <span
                  className={`rounded px-2 py-1 text-xs font-semibold ${
                    log.status === 'completed'
                      ? 'bg-emerald-100 text-emerald-700'
                      : log.status === 'error'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {log.status}
                </span>
              </div>

              <p className="mb-3 text-xs text-slate-500">Started: {new Date(log.startedAt).toLocaleString()}</p>

              <div className="space-y-2">
                {log.steps.map((step) => (
                  <div key={`${log.id}-${step.stepId}-${step.index}`} className="rounded bg-slate-50 px-3 py-2 text-sm">
                    <p className="font-medium">
                      #{step.index + 1} {step.type.toUpperCase()} - {step.status}
                    </p>
                    <p className="text-slate-600">{step.message}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Logs;
