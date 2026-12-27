# Social: mini social post app (3W assignment)
React + Vite, Express, MongoDB (two collections: users, posts), JWT, bcrypt, Cloudinary.

## Features
Signup/login, text and/or image posts, paginated public feed, search, sort tabs, like/unlike, comments, delete own post.
UI is inspired by the TaskPlanet Social page.

## Structure
`backend/` (config, controllers, middleware, models, routes) and `frontend/src/` (components, pages, context, services, styles).

## Run locally (Windows PowerShell, Node 20+)
    cd backend
    npm install
    Copy-Item .env.example .env   # then fill in the values
    npm run dev

In a second terminal:

    cd frontend
    npm install
    Copy-Item .env.example .env
    npm run dev

Open http://localhost:5173

## Environment variables
Backend: MONGO_URI, JWT_SECRET, CLIENT_URL (no trailing slash), CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, PORT.
Frontend: VITE_API_URL (must end with /api).

## API (all /api/posts routes need `Authorization: Bearer <token>`)
| Method | Path | Body / query |
|---|---|---|
| POST | /api/auth/signup | fullName, email, password, confirmPassword |
| POST | /api/auth/login | email, password |
| GET | /api/auth/me | token |
| GET | /api/posts | page, sort=new/liked/commented, q |
| POST | /api/posts | multipart: text, image (max 5 MB) |
| GET, DELETE | /api/posts/:id | delete is owner only |
| POST | /api/posts/:id/like | toggles |
| POST | /api/posts/:id/comments | text |

## GitHub
Create an empty **public** repo, then from the project root:

    git init
    git add .
    git commit -m "Mini social app"
    git branch -M main
    git remote add origin https://github.com/YOUR_NAME/YOUR_REPO.git
    git push -u origin main

## Deploy
1. Atlas: create a free cluster and database user; allow 0.0.0.0/0 under Network Access.
2. Render: new Web Service, root `backend`, build `npm install`, start `npm start`, add backend variables.
3. Vercel: import repo, root `frontend`, set VITE_API_URL to `https://YOUR-API.onrender.com/api`.
4. Set CLIENT_URL on Render to your Vercel URL and redeploy.
