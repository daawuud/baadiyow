---
noteId: "32135080434f11f189ba3dbcadc4cba2"
tags: []

---

# Admin Dashboard Setup Guide

## Overview
The Admin Dashboard allows authorized administrators to manage all aspects of the Family Website including content, events, members, and site settings.

## Default Admin Credentials

**Username:** `admin`  
**Password:** `admin123`

⚠️ **IMPORTANT:** Change these credentials immediately after first login in a production environment!

## Accessing the Admin Dashboard

1. Navigate to: `http://localhost:5173/admin/login`
2. Enter your admin credentials
3. Click "Login"

## Admin Features

### 1. Dashboard Overview
- View quick statistics (number of members, events, announcements)
- Quick action buttons to add content
- Welcome information

### 2. Manage Homepage
Edit the main hero section of your website:
- **Hero Title**: Main welcome message
- **Hero Description**: Tagline or description
- **Hero Image URL**: Background image for the hero section
- **Button Texts & Links**: Customize CTA buttons

### 3. Manage Slider
Create and manage featured slides:
- **Add New Slide**: Title, content, image URL, and display order
- **Edit Slides**: Modify existing slide content
- **Delete Slides**: Remove unwanted slides
- **Reorder Slides**: Control which slides appear first
- **Auto-advance**: Slides automatically cycle every 5 seconds on the homepage

### 4. Manage Announcements
Post news and updates:
- **Create Announcement**: Add title and content
- **Publish/Unpublish**: Control visibility without deleting
- **Edit Announcements**: Modify existing announcements
- **Delete**: Remove announcements permanently

### 5. Manage Events
Organize family events:
- **Add Event**: Title, description, date, and location
- **Edit Events**: Update event details
- **Delete Events**: Remove past or cancelled events
- Events appear in chronological order on the homepage

### 6. Manage Family Members
Build your family directory:
- **Add Member Profile**: Name, email, relationship, bio
- **Upload Photo**: Add profile image URL
- **Edit Details**: Update member information
- **Delete Member**: Remove member from directory
- Members display with their photos and bios

### 7. Manage Sidebar
Customize the sidebar content:
- **Quick Links**: Add/remove navigation links
- **Update Contact Info**: Phone and email
- **WhatsApp Link**: Group chat invitation link
- Sidebar appears on the right (desktop) or below content (mobile)

### 8. Manage Footer
Control footer information:
- **Contact Information**: Email and phone number
- **Social Media Links**: Facebook, Instagram, Twitter, WhatsApp
- **Copyright Text**: Custom copyright message
- Footer appears on every page

## Security Features

### Authentication
- JWT token-based authentication
- 24-hour session expiration
- Secure password hashing with bcryptjs

### Authorization
- Only logged-in admins can access the dashboard
- Admin role verification on all protected routes
- Token validation on every API request

### Best Practices
1. **Change Default Password**: Update the admin password immediately
2. **Strong Passwords**: Use complex passwords (mix of letters, numbers, symbols)
3. **Session Management**: Always logout when finished
4. **Backup Data**: Regularly backup your database
5. **HTTPS in Production**: Always use HTTPS for admin access

## API Endpoints Reference

### Authentication
```
POST /api/auth/register      - Create new admin user
POST /api/auth/login         - Login and get JWT token
POST /api/auth/verify        - Verify token validity
```

### Homepage
```
GET  /api/homepage           - Get homepage content
PUT  /api/homepage           - Update homepage content (admin)
```

### Slides
```
GET    /api/slides           - Get all slides
GET    /api/slides/:id       - Get single slide
POST   /api/slides           - Create slide (admin)
PUT    /api/slides/:id       - Update slide (admin)
DELETE /api/slides/:id       - Delete slide (admin)
```

### Announcements
```
GET  /api/announcements              - Get published announcements
GET  /api/announcements/admin/all    - Get all announcements (admin)
POST /api/announcements              - Create announcement (admin)
PUT  /api/announcements/:id          - Update announcement (admin)
DELETE /api/announcements/:id        - Delete announcement (admin)
```

### Events
```
GET    /api/events           - Get all events
POST   /api/events           - Create event
PUT    /api/events/:id       - Update event
DELETE /api/events/:id       - Delete event
```

### Members
```
GET    /api/members          - Get all members
GET    /api/members/:id      - Get single member
POST   /api/members          - Add member
PUT    /api/members/:id      - Update member
DELETE /api/members/:id      - Delete member
```

### Settings
```
GET  /api/settings           - Get footer settings
PUT  /api/settings           - Update footer settings (admin)
```

## Troubleshooting

### Can't Login
- Verify username and password are correct
- Check that backend server is running (`npm run dev` in backend folder)
- Clear browser cache and try again

### Changes Not Saving
- Ensure backend is running and connected to database
- Check that you're logged in (valid token)
- Verify database connection in `.env` file

### Images Not Displaying
- Use full URLs (http://... or https://...)
- Ensure image URLs are accessible publicly
- For local testing, use placeholder services like `via.placeholder.com`

### Database Connection Issues
- Verify PostgreSQL is running
- Check `DATABASE_URL` in `.env` matches your database credentials
- Ensure the `family_website` database exists
- Run schema migration: `psql -U root -d family_website -f database/schema.sql`

## Database Schema

The admin system uses the following tables:

- **users**: Admin user accounts and roles
- **homepage_content**: Hero section and CTA button content
- **slides**: Featured slides/carousel content
- **announcements**: News and announcements
- **events**: Family events (extends existing events table)
- **members**: Family members directory
- **sidebar_links**: Navigation links in sidebar
- **footer_settings**: Footer contact info and social links

## Content Management Best Practices

### Homepage
- Keep titles concise (under 100 characters)
- Use high-quality background images
- Test button links before publishing

### Announcements
- Write clear, engaging content
- Use appropriate tone for family communication
- Publish important news immediately, draft minor updates

### Events
- Include complete date and location information
- Provide clear event descriptions
- Update past events or delete them to keep list current

### Members
- Use professional profile photos
- Write meaningful bios
- Keep relationship information accurate

### Slides
- Use consistent image dimensions (recommended: 400x200px)
- Rotate slides regularly to keep content fresh
- Preview slides on the homepage before finalizing

## Logging Out

Always logout when you're finished:
1. Click the "Logout" button in the top-right corner
2. You'll be redirected to the login page
3. Your session will be invalidated

## Getting Help

For technical support:
1. Check the troubleshooting section above
2. Review console errors (open browser DevTools with F12)
3. Check backend logs in the terminal

---

**Last Updated:** April 2026  
**Version:** 1.0.0