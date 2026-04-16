import { useState } from 'react';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';
import StepForm from '../components/StepForm';

const API_URL = 'http://localhost:4000';

function Builder() {
  const [name, setName] = useState('');
  const [steps, setSteps] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const addStep = (type) => {
    const defaultConfig =
      type === 'api'
        ? { method: 'GET', url: '' }
        : { field: '', operator: '==', value: '' };

    setSteps((prev) => [...prev, { id: uuidv4(), type, config: defaultConfig }]);
  };

  const updateStep = (id, updatedStep) => {
    setSteps((prev) => prev.map((step) => (step.id === id ? updatedStep : step)));
  };

  const removeStep = (id) => {
    setSteps((prev) => prev.filter((step) => step.id !== id));
  };

  const saveWorkflow = async () => {
    setSaving(true);
    setMessage('');
    setError('');

    if (!name.trim()) {
      setError('Workflow name is required.');
      setSaving(false);
      return;
    }

    if (steps.length === 0) {
      setError('Add at least one step.');
      setSaving(false);
      return;
    }

    try {
      await axios.post(`${API_URL}/workflows`, { name, steps });
      setMessage('Workflow saved successfully.');
      setName('');
      setSteps([]);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to save workflow');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <h2 className="mb-5 text-xl font-semibold">Workflow Builder</h2>

      {message && <p className="mb-3 rounded bg-emerald-100 px-3 py-2 text-emerald-700">{message}</p>}
      {error && <p className="mb-3 rounded bg-red-100 px-3 py-2 text-red-700">{error}</p>}

      <div className="mb-4 rounded border bg-white p-4 shadow-sm">
        <label className="text-sm">
          <span className="mb-1 block font-medium">Workflow Name</span>
          <input
            className="w-full rounded border px-3 py-2"
            placeholder="My automation"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
      </div>

      <div className="mb-4 flex gap-2">
        <button
          type="button"
          className="rounded bg-slate-800 px-3 py-2 text-white hover:bg-slate-900"
          onClick={() => addStep('api')}
        >
          Add API Step
        </button>
        <button
          type="button"
          className="rounded bg-slate-800 px-3 py-2 text-white hover:bg-slate-900"
          onClick={() => addStep('condition')}
        >
          Add Condition Step
        </button>
      </div>

      <div className="space-y-3">
        {steps.map((step, index) => (
          <StepForm
            key={step.id}
            index={index}
            step={step}
            onChange={(updatedStep) => updateStep(step.id, updatedStep)}
            onRemove={() => removeStep(step.id)}
          />
        ))}
      </div>

      <button
        type="button"
        className="mt-5 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-70"
        onClick={saveWorkflow}
        disabled={saving}
      >
        {saving ? 'Saving...' : 'Save Workflow'}
      </button>
    </section>
  );
}

export default Builder;
