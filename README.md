# CampusHub

**Discover skills. Connect with students. Grow together.**

A skill-sharing platform for Eastern University students.

---

## About

Every campus has students who are good at something, from web development to academic writing. CampusHub makes those skills visible, so students can find each other, connect and learn together.

## Features

- **Discover** students by skill, department or semester
- **Share skills** you can teach and list skills you want to learn
- **Recommendations** based on matching skills
- **Connections** with send, accept, reject and cancel
- **Private messaging** between connected students
- **Notifications** for connection activity
- **Admin panel** to manage student accounts and the skill list

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, TanStack Start, Vite, Tailwind CSS |
| Backend | PHP (PDO, session authentication) |
| Database | MySQL / MariaDB |

## Getting Started

### Prerequisites

- [XAMPP](https://www.apachefriends.org)
- [Node.js](https://nodejs.org) (LTS)

### Installation

1. **Clone the repository** into XAMPP's `htdocs`. The folder must be named `campus_hub`.

   ```bash
   cd C:\xampp\htdocs
   git clone <your-repository-url> campus_hub
   ```

2. **Start** Apache and MySQL from the XAMPP Control Panel.

3. **Set up the database** at http://localhost/phpmyadmin: import `database/schema.sql`, select `campushub`, then import `database/sample_data.sql`.

4. **Run the frontend**

   ```bash
   cd campus_hub/frontend
   npm install
   npm run dev
   ```

5. Open **http://localhost:8080**

### Demo accounts

> ⚠️ For local testing only. Remove them before deploying.

| Role | URL | Email | Password |
|---|---|---|---|
| Student | `/login` | `rahim@example.com` | `Student@123` |
| Admin | `/admin` | `admin@example.com` | `Admin@123` |

## API Overview

Base URL: `http://localhost/campus_hub/backend`

| Endpoint | Purpose |
|---|---|
| `auth/register.php`, `auth/login.php`, `auth/logout.php` | Accounts and sessions |
| `students/profile.php`, `students/discover.php` | Profiles and directory |
| `skills/index.php` | A student's skills |
| `connections/index.php`, `connections/requests.php` | Connections and requests |
| `messages/index.php` | Conversations and messages |
| `notifications/index.php` | Notifications |
| `admin/index.php` | Admin management |

## Project Structure

```
campus_hub/
├── backend/     # PHP API
├── database/    # Schema, sample data and queries
├── docs/        # Screenshots
└── frontend/    # React application
```

Database settings are in `backend/config/database.php`.

## Testing

```bash
cd frontend
npm test
npm run build
```

## ⚠️ Limitations

- Built for local use. The frontend API address and the backend's allowed origin point to `localhost`.
- Password change, photo upload and self-deactivation are not supported yet.
