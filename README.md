# Mini Workflow Automation Tool

A beginner-friendly workflow automation app (inspired by n8n) with:

- **Backend:** Node.js + Express
- **Frontend:** React (Vite) + Tailwind classes (CDN)
- **HTTP client:** Axios
- **IDs:** UUID
- **Storage:** JSON file (`server/workflows.json`) + in-memory execution logs
- **Auth / DB:** none

## Features

- Create workflows with ordered steps
- Step types:
  - **Condition:** compare field values with `>`, `<`, `==`
  - **API:** perform `GET`/`POST` requests
- Run workflows manually from dashboard
- Trigger workflows via webhook (`POST /webhook`)
- View execution logs with step-by-step results

## Project Structure

```txt
server/
  index.js
  executor.js
  logger.js
  workflows.json

client/
  src/
    App.js
    pages/
      Dashboard.js
      Builder.js
      Logs.js
    components/
      StepForm.js
```

## Run Locally

### 1) Start backend

```bash
cd server
npm install
npm run dev
```

Backend runs on `http://localhost:4000`.

### 2) Start frontend

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## API Endpoints

- `GET /workflows` - list workflows
- `GET /workflows/:id` - get one workflow
- `POST /workflows` - create workflow
- `POST /workflows/:id/run` - run workflow manually
- `POST /webhook` - trigger workflow through webhook
  - payload example:

```json
{
  "workflowId": "f4d5f8c2-86f4-4ce6-b505-e2ea2ff4aa11",
  "data": { "score": 90 }
}
```

- `GET /logs` - list execution logs

## Preloaded Example Workflow

`server/workflows.json` includes an example workflow named:

**"Example: Validate Score and Call API"**

1. Condition: `score > 50`
2. API GET: `https://jsonplaceholder.typicode.com/todos/1`

You can run it from the dashboard or through `/webhook`.
