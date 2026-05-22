# FindMyTutor - Local Tutor Discovery Portal

FindMyTutor is a simple tutor finding platform built for students and tutors to connect easily based on subject and nearby location.

Students can search tutors using subject, area, city, fees, and teaching mode. Tutors can view student tuition requirements and connect with students nearby.

The project includes separate dashboards for students and tutors, authentication system, tutor profiles, student requirement posts, and a basic messaging system.

Built using React, TypeScript, Node.js, Express, MongoDB, and Tailwind CSS.

## Tech Stack

React.js

TypeScript

Node.js

Express.js

MongoDB

Tailwind CSS

JWT Authentication

## Features

Student login and tutor login

Tutor search and filtering

Student tuition requirement posts

Role based dashboards

Messaging system

Location based discovery

Responsive UI

## Live Demo

https://findmytutor-225500343559.asia-southeast1.run.app/

## GitHub

https://github.com/UMMAR511/findmytutor

## Run Locally

```bash
npm install
npm run dev


## Directory Index Structure

```
├── data/                    # Local JSON database storage folders
├── server/                  # Core Express server modules
│   ├── auth.ts              # JWT verify middlewares, hash operations
│   └── db.ts                # Dual-mode database configurations & seed scripts
├── src/                     # React Single-page codebase files
│   ├── components/          # Sharable interface cards or navbars
│   ├── context/             # AuthContext session states Provider
│   ├── pages/               # Public and dashboard views
│   ├── services/            # Axios API coordination client
│   ├── App.tsx              # Router paths configurations
│   ├── index.css            # Tailwind theme configurations & Google fonts
│   └── main.tsx             # DOM entry mounts
├── server.ts                # Express server listener & Vite integration
├── package.json             # Build script declarations & dependencies
└── tsconfig.json            # Typescript parameters
```
