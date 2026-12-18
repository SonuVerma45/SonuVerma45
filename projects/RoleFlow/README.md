# RoleFlow — Job Application Tracker
[**Try the live demo ↗**](https://roleflow-sonu-verma.finerosemary64.chatgpt.site) · React · Express · Node.js · MongoDB

Which interview needs preparation today? RoleFlow keeps the role, current stage, next follow-up and notes together. Search by company, role or location and export the filtered list to CSV.

![RoleFlow dashboard with sample applications](dashboard.jpg)

## Try it in a minute
Open the [demo](https://roleflow-sonu-verma.finerosemary64.chatgpt.site) or run the build and open `dist/index.html`. The demo uses fictional applications and browser local storage. Click a row to change its stage, enter notes or schedule a follow-up. Reload to see the saved change. Click Interviews to filter, or open Insights to see stage percentages. CSV includes every matching row, including notes. Follow-ups appear in the app only.

## Run the full stack
Use Node.js 24, npm and a running local MongoDB instance. Run the following in a terminal.

    git clone https://github.com/SonuVerma45/SonuVerma45.git
    cd SonuVerma45/projects/RoleFlow

    npm ci
    npm run build
    npm test
    npm start

Visit http://127.0.0.1:4000 and create your first application. This version starts empty. Refresh the page to check persistence in the jobs collection. Local MongoDB defaults to mongodb://127.0.0.1:27017/roleflow. For Atlas, copy .env.example to .env and replace MONGODB_URI with your connection string including the database name. Allow your client IP and use a database user scoped to that database. Never commit .env.

## Architecture
React renders both builds from app.jsx. The build script generates dist/index.html for the standalone demo and full/index.html for the API client. Rebuild after UI edits. Express serves full/ on loopback. The server uses the official MongoDB Node driver and checks fields with schema.js. This is a single-user local server without authentication. Keep the API private. Add authentication and per-user record ownership before deploying the backend to a shared environment.

| Method | Path | Result |
| --- | --- | --- |
| GET | /api/jobs | List applications |
| POST | /api/jobs | Create and return a document with its ID |
| PUT | /api/jobs/:id | Replace editable fields |
| DELETE | /api/jobs/:id | Remove a document |

Example POST or PUT body

    {"company":"Acme","role":"React Developer","location":"Remote","status":"Applied","date":"2026-12-18","next":"2026-12-22","notes":"Review portfolio"}

Tests run through HTTP against an in-memory collection double. To verify a real database, start the app, add a job, restart Node, edit the job and check MongoDB before deleting it.


Built by [Sonu Verma](https://github.com/SonuVerma45). Company names and logos in the demo are illustrative. Icons by Lucide and Simple Icons.
