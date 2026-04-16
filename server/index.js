const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { executeWorkflow } = require('./executor');
const {
  createExecutionLog,
  addStepLog,
  finishExecutionLog,
  getExecutionLogs
} = require('./logger');

const app = express();
const PORT = process.env.PORT || 4000;
const WORKFLOWS_FILE = path.join(__dirname, 'workflows.json');

app.use(cors());
app.use(express.json());

function loadWorkflows() {
  if (!fs.existsSync(WORKFLOWS_FILE)) {
    fs.writeFileSync(WORKFLOWS_FILE, '[]', 'utf8');
  }
  const raw = fs.readFileSync(WORKFLOWS_FILE, 'utf8');
  return JSON.parse(raw || '[]');
}

function saveWorkflows(workflows) {
  fs.writeFileSync(WORKFLOWS_FILE, JSON.stringify(workflows, null, 2), 'utf8');
}

async function runWorkflow(workflow, input) {
  const log = createExecutionLog(workflow.id, workflow.name, input);

  try {
    const result = await executeWorkflow(workflow, input, {
      addStepLog: (stepLog) => addStepLog(log.id, stepLog)
    });

    finishExecutionLog(log.id, result.status, result);
    return result;
  } catch (error) {
    finishExecutionLog(log.id, 'error', null, error.message);
    throw error;
  }
}

app.get('/workflows', (req, res) => {
  res.json(loadWorkflows());
});

app.get('/workflows/:id', (req, res) => {
  const workflows = loadWorkflows();
  const workflow = workflows.find((item) => item.id === req.params.id);
  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }
  res.json(workflow);
});

app.post('/workflows', (req, res) => {
  const workflows = loadWorkflows();
  const { name, steps } = req.body;

  if (!name || !Array.isArray(steps)) {
    return res.status(400).json({ error: 'Invalid payload' });
  }

  const workflow = {
    id: uuidv4(),
    name,
    steps: steps.map((step) => ({
      id: step.id || uuidv4(),
      type: step.type,
      config: step.config || {}
    }))
  };

  workflows.push(workflow);
  saveWorkflows(workflows);
  res.status(201).json(workflow);
});

app.post('/workflows/:id/run', async (req, res) => {
  const workflows = loadWorkflows();
  const workflow = workflows.find((item) => item.id === req.params.id);

  if (!workflow) {
    return res.status(404).json({ error: 'Workflow not found' });
  }

  try {
    const result = await runWorkflow(workflow, req.body || {});
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/webhook', async (req, res) => {
  const workflows = loadWorkflows();
  const { workflowId, data } = req.body || {};

  const workflow = workflowId
    ? workflows.find((item) => item.id === workflowId)
    : workflows[0];

  if (!workflow) {
    return res.status(404).json({ error: 'No workflow available' });
  }

  try {
    const result = await runWorkflow(workflow, data || req.body || {});
    res.json({ message: 'Webhook processed', workflowId: workflow.id, result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/logs', (req, res) => {
  res.json(getExecutionLogs());
});

app.listen(PORT, () => {
  console.log(`Workflow server running on http://localhost:${PORT}`);
});
