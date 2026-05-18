---
noteId: "1c2ac7a043c511f189ba3dbcadc4cba2"
tags: []

---

# Quick Start Guide

## Get the Family Website Running in 5 Minutes

### Prerequisites
- Node.js v16+
- PostgreSQL installed and running
- Terminal/Command Line access

### Step 1: Initialize Database (1 minute)

```bash
cd database
psql -U root -d family_website -f schema.sql
cd ..
```

This creates all tables and inserts sample data including a test admin account.

### Step 2: Start the Backend (1 minute)

```bash
cd backend
npm install
npm run dev
```

Backend runs on: `http://localhost:5001`

✅ You'll see: `Server running on port 5001`

### Step 3: Start the Frontend (1 minute)

Open a **new terminal window** and run:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`

✅ You'll see: `➜  Local:   http://localhost:5173/`

### Step 4: View Your Website

1. Open browser to: `http://localhost:5173`
2. ✅ You should see the responsive homepage with all sections

### Step 5: Access Admin Dashboard

1. Navigate to: `http://localhost:5173/admin/login`
2. Login with:
   - Username: `admin`
   - Password: `admin123`
3. ✅ You're now in the admin panel!

---

## What You Can Do in the Admin Dashboard

### 📝 Edit Homepage Content
- Change the hero title and description
- Update hero image URL
- Customize CTA button text and links

### 🖼️ Manage Slides
- Add/edit featured slides
- Change slide order
- Delete unwanted slides
- Slides auto-advance every 5 seconds on homepage

### 📢 Create Announcements
- Write news posts
- Publish immediately or save as draft
- View all announcements in admin panel

### 📅 Manage Events
- Create upcoming family events
- Add event dates and locations
- Delete past events

### 👥 Add Family Members
- Create member profiles
- Add photos (via URL), bio, relationship
- Search and filter members

### 🔗 Manage Links & Footer
- Update contact email and phone
- Add social media links
- Customize copyright text

---

## Project Structure

```
Family Web/
├── frontend/           # React app
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── pages/      # Login, Admin Dashboard
│   │   └── App.tsx     # Main app with routing
│   ├── package.json
│   └── vite.config.ts
│
├── backend/            # Express API
│   ├── server.js       # Main server
│   ├── routes/         # API route handlers
│   ├── middleware/     # Auth middleware
│   ├── package.json
│   └── .env            # Database & JWT config
│
└── database/           # PostgreSQL
    └── schema.sql      # All table definitions
```

---

## Common Commands

### Backend
```bash
cd backend

npm install              # Install dependencies
npm run dev              # Start development server
npm start                # Start production server
```

### Frontend
```bash
cd frontend

npm install              # Install dependencies
npm run dev              # Start dev server with hot reload
npm run build            # Build for production
npm run preview          # Preview production build
```

### Database
```bash
# Reset database to initial state
psql -U root -d family_website -f database/schema.sql

# Connect to database directly
psql -U root -d family_website

# View all admin users
SELECT id, username, email, role, is_active FROM users;

# View homepage content
SELECT * FROM homepage_content;
```

---

## Troubleshooting

### Backend won't start
```bash
# Check if port 5001 is already in use
lsof -i :5001

# If in use, kill the process or change port in backend/.env
```

### Database connection error
```bash
# Verify PostgreSQL is running
psql --version

# Check connection string in backend/.env
cat backend/.env

# Try connecting directly
psql -U root -d family_website
```

### Can't login to admin
```bash
# Verify admin user exists
psql -U root -d family_website -c "SELECT * FROM users;"

# If not, re-run schema.sql
psql -U root -d family_website -f database/schema.sql
```

### Frontend shows blank page
```bash
# Clear browser cache
# Press: Ctrl+Shift+Delete (or Cmd+Shift+Delete on Mac)

# Check console for errors
# Press: F12 to open DevTools
```

---

## Next Steps

1. **Change admin password** - Login and use `/admin/login` to update credentials
2. **Customize homepage** - Edit hero content in admin dashboard
3. **Add your family** - Create member profiles with photos and bios
4. **Plan events** - Create family events and announcements
5. **Deploy** - When ready, follow deployment guide

---

## For Detailed Documentation

- **Admin Features**: See [ADMIN_GUIDE.md](ADMIN_GUIDE.md)
- **API Details**: See [README.md](README.md)
- **Database**: See [database/schema.sql](database/schema.sql)

---

## Useful Links

- Frontend: http://localhost:5173
- Admin Login: http://localhost:5173/admin/login
- Backend API: http://localhost:5001
- React Docs: https://react.dev
- Tailwind CSS: https://tailwindcss.com
- Express Docs: https://expressjs.com

---

**Need Help?** Check the troubleshooting section above or review the detailed guides.
