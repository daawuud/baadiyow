---
noteId: "29013b30432a11f189ba3dbcadc4cba2"
tags: []

---

# Family Website

A modern, responsive family website built with React, TypeScript, Tailwind CSS, Node.js, Express, and PostgreSQL.

## Project Structure

```
family-web/
├── frontend/          # React TypeScript frontend
│   ├── src/
│   │   ├── components/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── backend/           # Node.js Express API
│   ├── server.js
│   ├── package.json
│   └── .env
├── database/          # PostgreSQL schema and scripts
│   └── schema.sql
└── README.md
```

## Tech Stack

- **Frontend**: React 18 with TypeScript, Tailwind CSS, Vite
- **Backend**: Node.js with Express.js
- **Database**: PostgreSQL
- **Styling**: Tailwind CSS for responsive design

## Features

- ✅ Responsive family homepage with modern design
- ✅ Interactive slider for family highlights
- ✅ Mobile-friendly hamburger navigation
- ✅ **Admin Dashboard** for content management
- ✅ RESTful API for family data
- ✅ Database integration for members, events, news, contributions
- ✅ Secure admin authentication with JWT tokens
- ✅ Real-time content updates without code changes

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL
- npm or yarn

## Database Setup

1. Ensure PostgreSQL is installed and running
2. Create the database and schema:
   ```bash
   psql -U root -d family_website -f database/schema.sql
   ```
   This will create all tables and insert sample data including:
   - Default admin user (username: admin, password: admin123)
   - Sample homepage content
   - Sample slides for the carousel
   - Sample footer settings

3. Update the `DATABASE_URL` in `backend/.env` if using different credentials:
   ```
   DATABASE_URL=postgresql://username:password@localhost:5432/family_website
   ```

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will run on `http://localhost:5173`

## Admin Dashboard

Access the admin panel at: `http://localhost:5173/admin/login`

**Default Credentials:**
- Username: `admin`
- Password: `admin123`

⚠️ **Change these credentials in production!**

### Admin Features
- 📝 Edit homepage content (hero title, description, images, buttons)
- 🖼️ Manage image slider (add, edit, delete, reorder slides)
- 📢 Create and publish announcements
- 📅 Manage family events
- 👥 Add and manage family members
- 🔗 Customize sidebar links and contact info
- 🏷️ Update footer settings and social media links
- 🔐 Secure admin authentication

**See [ADMIN_GUIDE.md](ADMIN_GUIDE.md) for detailed admin documentation.**

## API Endpoints

### Public Endpoints
- `GET /api/health` - Health check
- `GET /api/members` - Get all family members
- `GET /api/events` - Get all events
- `GET /api/news` - Get all news
- `GET /api/contributions` - Get all contributions
- `GET /api/homepage` - Get homepage content
- `GET /api/slides` - Get slider slides
- `GET /api/announcements` - Get published announcements
- `GET /api/settings` - Get footer settings

### Admin Endpoints (Authentication Required)
- `POST /api/auth/login` - Admin login
- `POST /api/auth/register` - Create admin user
- `POST /api/auth/verify` - Verify token
- `PUT /api/homepage` - Update homepage content
- `POST /api/slides` - Create slide
- `PUT /api/slides/:id` - Update slide
- `DELETE /api/slides/:id` - Delete slide
- `POST /api/announcements` - Create announcement
- `PUT /api/announcements/:id` - Update announcement
- `DELETE /api/announcements/:id` - Delete announcement
- `POST /api/members` - Add member
- `PUT /api/members/:id` - Update member
- `DELETE /api/members/:id` - Delete member
- `POST /api/events` - Create event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event
- `PUT /api/settings` - Update footer settings

## Development

- Frontend uses Vite for fast development
- Backend uses nodemon for auto-restart
- Tailwind CSS for styling
- TypeScript for type safety

## Deployment

1. Build the frontend:
   ```bash
   cd frontend && npm run build
   ```

2. The built files will be in `frontend/dist/`

3. For production, set up your PostgreSQL database and update environment variables

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.