# CampusHub

A website where Eastern University students find classmates by skill, connect with them and chat.

## Features

**Students**
- Register, sign in and edit their profile
- List skills they can teach or want to learn
- Search for students and send connection requests
- Chat with connections and get notifications

**Admin**
- Deactivate or reactivate student accounts
- Add skills, and remove skills nobody is using

## Built with

- Frontend: React, TypeScript, Tailwind CSS (TanStack Start, Vite)
- Backend: PHP
- Database: MySQL

## What you need

- [XAMPP](https://www.apachefriends.org)
- [Node.js](https://nodejs.org) (LTS version)

## Setup (Windows)

The examples use `C:\xampp`. If XAMPP is on another drive, such as `F:`, use that letter instead.

1. **Copy the project** into `C:\xampp\htdocs\campus_hub`, so that `backend`, `database` and `frontend` are directly inside it.
2. **Start** Apache and MySQL in the XAMPP Control Panel.
3. **Create the database.** Open http://localhost/phpmyadmin, import `database/schema.sql`, select `campushub`, then import `database/sample_data.sql`.
4. **Start the website** in Command Prompt:

   ```
   cd /d C:\xampp\htdocs\campus_hub\frontend
   npm install
   npm run dev
   ```

   In PowerShell, leave out `/d`. You only need `npm install` the first time.
5. **Open** http://localhost:8080 and keep the terminal window open.

## Demo logins (local testing only)

| Role    | Page                        | Email             | Password    |
|---------|-----------------------------|-------------------|-------------|
| Student | http://localhost:8080/login | rahim@example.com | Student@123 |
| Admin   | http://localhost:8080/admin | admin@example.com | Admin@123   |

Other students: nusrat, tanvir, sadia, fahim, mim and sakib (same email ending and password).

## Folders

```
backend/    PHP API
database/   SQL files
frontend/   React website
```

The database connection settings are in `backend/config/database.php` (default: user `root`, no password).

## Common problems

| Problem | Fix |
|---|---|
| `npm` cannot find `package.json` | You are in the wrong folder. Go to `frontend` first. |
| "Running scripts is disabled" | Use `npm.cmd` instead of `npm`, or use Command Prompt. |
| Cannot reach the server | Start Apache and MySQL, and check the folder is named `campus_hub`. |
| Login fails on another address | Use `http://localhost:8080`, not an IP address or another port. |
