function StepForm({ index, step, onChange, onRemove }) {
  const updateConfig = (key, value) => {
    onChange({
      ...step,
      config: {
        ...step.config,
        [key]: value
      }
    });
  };

  return (
    <div className="rounded border bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-medium">Step {index + 1}</h3>
        <button
          type="button"
          className="rounded bg-red-50 px-2 py-1 text-xs text-red-700 hover:bg-red-100"
          onClick={onRemove}
        >
          Remove
        </button>
      </div>

      <label className="mb-3 block text-sm">
        <span className="mb-1 block">Step Type</span>
        <select
          className="w-full rounded border px-3 py-2"
          value={step.type}
          onChange={(e) => onChange({ ...step, type: e.target.value, config: {} })}
        >
          <option value="api">API</option>
          <option value="condition">Condition</option>
        </select>
      </label>

      {step.type === 'api' ? (
        <div className="grid gap-3 md:grid-cols-2">
          <label className="text-sm">
            <span className="mb-1 block">Method</span>
            <select
              className="w-full rounded border px-3 py-2"
              value={step.config.method || 'GET'}
              onChange={(e) => updateConfig('method', e.target.value)}
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
            </select>
          </label>
          <label className="text-sm md:col-span-2">
            <span className="mb-1 block">URL</span>
            <input
              className="w-full rounded border px-3 py-2"
              placeholder="https://api.example.com/data"
              value={step.config.url || ''}
              onChange={(e) => updateConfig('url', e.target.value)}
            />
          </label>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-3">
          <label className="text-sm">
            <span className="mb-1 block">Field</span>
            <input
              className="w-full rounded border px-3 py-2"
              placeholder="score or user.age"
              value={step.config.field || ''}
              onChange={(e) => updateConfig('field', e.target.value)}
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block">Operator</span>
            <select
              className="w-full rounded border px-3 py-2"
              value={step.config.operator || '=='}
              onChange={(e) => updateConfig('operator', e.target.value)}
            >
              <option value=">">&gt;</option>
              <option value="<">&lt;</option>
              <option value="==">==</option>
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block">Value</span>
            <input
              className="w-full rounded border px-3 py-2"
              value={step.config.value || ''}
              onChange={(e) => updateConfig('value', e.target.value)}
            />
          </label>
        </div>
      )}
    </div>
  );
}

export default StepForm;
