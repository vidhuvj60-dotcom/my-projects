import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:4000';

function Dashboard() {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [runningId, setRunningId] = useState('');

  const loadWorkflows = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`${API_URL}/workflows`);
      setWorkflows(response.data);
    } catch (err) {
      setError(err.message || 'Failed to load workflows');
    } finally {
      setLoading(false);
    }
  };

  const runWorkflow = async (workflowId) => {
    setRunningId(workflowId);
    setError('');

    try {
      await axios.post(`${API_URL}/workflows/${workflowId}/run`, {
        score: 80,
        source: 'manual-run'
      });
      await loadWorkflows();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Run failed');
    } finally {
      setRunningId('');
    }
  };

  useEffect(() => {
    loadWorkflows();
  }, []);

  return (
    <section>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Workflows</h2>
        <Link className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700" to="/builder">
          Create New
        </Link>
      </div>

      {error && <p className="mb-3 rounded bg-red-100 px-3 py-2 text-red-700">{error}</p>}
      {loading ? (
        <p>Loading workflows...</p>
      ) : workflows.length === 0 ? (
        <p className="rounded border border-dashed p-6 text-center text-slate-500">No workflows yet.</p>
      ) : (
        <div className="space-y-3">
          {workflows.map((workflow) => (
            <div key={workflow.id} className="flex items-center justify-between rounded border bg-white p-4 shadow-sm">
              <div>
                <h3 className="font-medium">{workflow.name}</h3>
                <p className="text-sm text-slate-500">{workflow.steps.length} steps</p>
              </div>
              <button
                type="button"
                className="rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
                onClick={() => runWorkflow(workflow.id)}
                disabled={runningId === workflow.id}
              >
                {runningId === workflow.id ? 'Running...' : 'Run'}
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Dashboard;
