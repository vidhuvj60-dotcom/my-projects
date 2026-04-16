const axios = require('axios');

function getNestedValue(obj, path) {
  if (!path) return undefined;
  return path.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), obj);
}

function compareValues(left, operator, right) {
  switch (operator) {
    case '>':
      return Number(left) > Number(right);
    case '<':
      return Number(left) < Number(right);
    case '==':
      return String(left) === String(right);
    default:
      return false;
  }
}

async function executeWorkflow(workflow, input, logHandlers) {
  const context = {
    input,
    lastResult: input,
    stepResults: {}
  };

  for (const [index, step] of workflow.steps.entries()) {
    if (step.type === 'condition') {
      const actualValue =
        getNestedValue(context.lastResult, step.config.field) ??
        getNestedValue(context.input, step.config.field);
      const passed = compareValues(actualValue, step.config.operator, step.config.value);

      logHandlers.addStepLog({
        stepId: step.id,
        type: step.type,
        index,
        status: passed ? 'passed' : 'failed',
        message: `Condition ${step.config.field} ${step.config.operator} ${step.config.value}`,
        details: { actualValue }
      });

      if (!passed) {
        return {
          status: 'stopped',
          reason: 'Condition failed',
          failedStepId: step.id,
          context
        };
      }

      continue;
    }

    if (step.type === 'api') {
      try {
        const method = (step.config.method || 'GET').toUpperCase();
        const response = await axios({
          method,
          url: step.config.url,
          data: method === 'POST' ? context.lastResult : undefined
        });

        context.lastResult = response.data;
        context.stepResults[step.id] = response.data;

        logHandlers.addStepLog({
          stepId: step.id,
          type: step.type,
          index,
          status: 'success',
          message: `API call ${method} ${step.config.url}`,
          details: { status: response.status, data: response.data }
        });
      } catch (error) {
        logHandlers.addStepLog({
          stepId: step.id,
          type: step.type,
          index,
          status: 'error',
          message: `API call failed ${step.config.method} ${step.config.url}`,
          details: {
            error: error.message,
            response: error.response ? error.response.data : null
          }
        });

        throw error;
      }
    }
  }

  return {
    status: 'completed',
    context
  };
}

module.exports = { executeWorkflow };
