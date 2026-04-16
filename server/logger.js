const { v4: uuidv4 } = require('uuid');

const executionLogs = [];

function createExecutionLog(workflowId, workflowName, input) {
  const log = {
    id: uuidv4(),
    workflowId,
    workflowName,
    startedAt: new Date().toISOString(),
    endedAt: null,
    status: 'running',
    input,
    steps: []
  };

  executionLogs.unshift(log);
  return log;
}

function addStepLog(logId, stepLog) {
  const log = executionLogs.find((entry) => entry.id === logId);
  if (!log) return;

  log.steps.push({
    ...stepLog,
    timestamp: new Date().toISOString()
  });
}

function finishExecutionLog(logId, status, result, error = null) {
  const log = executionLogs.find((entry) => entry.id === logId);
  if (!log) return;

  log.status = status;
  log.result = result;
  log.error = error;
  log.endedAt = new Date().toISOString();
}

function getExecutionLogs() {
  return executionLogs;
}

module.exports = {
  createExecutionLog,
  addStepLog,
  finishExecutionLog,
  getExecutionLogs
};
