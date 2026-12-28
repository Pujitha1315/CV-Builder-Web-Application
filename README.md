# CV Builder Web Application

A full-stack resume builder built with React, Node.js, Express, and MySQL.

## Features
- Create, edit, view, and delete resumes
- Personal details, education, skills, experience, and projects
- Live resume preview
- Two clean resume layouts
- Print / Save as PDF using the browser's print dialog
- MySQL persistence through an Express REST API
- Basic validation and responsive layout

## Requirements
- Node.js 18+
- MySQL 8+
- npm

## 1. Database setup
Create a MySQL database and table by running `database/schema.sql` in MySQL Workbench or the MySQL command line.

## 2. Configure the backend
```bash
cd server
cp .env.example .env
```
Edit `.env` and enter your MySQL username, password, host, and database.

Install and start:
```bash
npm install
npm run dev
```
The API runs at `http://localhost:5000`.

## 3. Configure the frontend
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open the local URL shown by Vite (usually `http://localhost:5173`).

## 4. Use the application
1. Fill in the resume form.
2. Add education, experience, and projects with the Add buttons.
3. Choose a template.
4. Click **Save Resume** to store it in MySQL.
5. Use **Print / Save PDF** and select "Save as PDF" in the print dialog.

## API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/resumes` | List saved resumes |
| GET | `/api/resumes/:id` | Get one resume |
| POST | `/api/resumes` | Create a resume |
| PUT | `/api/resumes/:id` | Update a resume |
| DELETE | `/api/resumes/:id` | Delete a resume |

## Project structure
```text
cv-builder-web-app/
├── client/                 # React + Vite frontend
├── server/                 # Express REST API
├── database/schema.sql     # MySQL schema
└── README.md
```

## Notes
- This is a portfolio/demo application, not a production hiring or identity-verification service.
- Do not commit your real `.env` file or database password.
- The `.env.example` file is safe to upload to GitHub.
