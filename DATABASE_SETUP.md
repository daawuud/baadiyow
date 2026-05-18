---
noteId: "2964b48043c511f189ba3dbcadc4cba2"
tags: []

---

# Database Setup & Migration Guide

## Database Credentials

The database is configured with the following credentials (update as needed):

```
Host: localhost
Port: 5432
Username: root
Password: jinK00s@1447a
Database: family_website
```

## Initial Setup

### Step 1: Ensure PostgreSQL is Running

**On macOS (Homebrew):**
```bash
brew services start postgresql
# Verify with:
psql --version
```

**On Windows (pgAdmin or Command Line):**
```bash
# Start PostgreSQL service from Services or:
pg_ctl -D "C:\Program Files\PostgreSQL\16\data" start
```

**On Linux:**
```bash
sudo systemctl start postgresql
```

### Step 2: Create Database and Apply Schema

```bash
# Navigate to project root
cd "Family Web"

# Run the schema script
psql -U root -d family_website -f database/schema.sql
```

If the database doesn't exist, create it first:
```bash
psql -U root -c "CREATE DATABASE family_website;"
```

### Step 3: Verify Setup

```bash
# Connect to the database
psql -U root -d family_website

# View all tables
\dt

# View admin user (should see: admin | admin@smith.com)
SELECT username, email, role FROM users;

# View homepage content
SELECT hero_title FROM homepage_content LIMIT 1;

# Exit
\q
```

---

## Database Schema Overview

### Core Tables

#### users
Stores admin user accounts for dashboard access.

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin',
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### homepage_content
Manages the hero section and CTA buttons on the homepage.

```sql
CREATE TABLE homepage_content (
    id SERIAL PRIMARY KEY,
    hero_title VARCHAR(255),
    hero_description TEXT,
    hero_image_url VARCHAR(500),
    hero_button1_text VARCHAR(100),
    hero_button1_link VARCHAR(255),
    hero_button2_text VARCHAR(100),
    hero_button2_link VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### slides
Stores featured slides for the carousel on the homepage.

```sql
CREATE TABLE slides (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    image_url VARCHAR(500),
    display_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### announcements
News and announcements with publish/draft functionality.

```sql
CREATE TABLE announcements (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    author_id INTEGER REFERENCES users(id),
    is_published BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### sidebar_links
Quick navigation links displayed in the sidebar.

```sql
CREATE TABLE sidebar_links (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    url VARCHAR(500),
    link_type VARCHAR(50),
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### footer_settings
Footer configuration including contact info and social media links.

```sql
CREATE TABLE footer_settings (
    id SERIAL PRIMARY KEY,
    contact_email VARCHAR(100),
    contact_phone VARCHAR(20),
    whatsapp_link VARCHAR(500),
    facebook_link VARCHAR(500),
    instagram_link VARCHAR(500),
    twitter_link VARCHAR(500),
    copyright_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### members (existing)
Family member profiles.

```sql
CREATE TABLE members (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    relationship VARCHAR(50),
    bio TEXT,
    profile_image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### events (existing)
Family events with dates and locations.

```sql
CREATE TABLE events (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255),
    description TEXT,
    date DATE,
    location VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### news (existing)
News articles authored by family members.

```sql
CREATE TABLE news (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255),
    content TEXT,
    author_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### contributions (existing)
Records of family member donations and volunteer work.

```sql
CREATE TABLE contributions (
    id SERIAL PRIMARY KEY,
    member_id INTEGER,
    type VARCHAR(50),
    description TEXT,
    amount DECIMAL(10,2),
    date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### family_relationships (existing)
Family tree relationships between members.

```sql
CREATE TABLE family_relationships (
    id SERIAL PRIMARY KEY,
    member_id INTEGER,
    related_member_id INTEGER,
    relationship_type VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Data Population

### Sample Data Included

The `schema.sql` file includes initial sample data:

**Admin User:**
- Username: `admin`
- Email: `admin@smith.com`
- Password: `admin123` (hashed with bcryptjs)

**Family Members:**
- John Smith (Patriarch)
- Jane Smith (Matriarch)
- Mike Smith (Son)
- Sarah Johnson (Daughter)

**Sample Events:**
- Annual Family Reunion (July 4, 2024)
- Monthly Family Meeting (June 15, 2024)
- Christmas Party (December 25, 2024)

**Homepage Content:**
- Hero title, description, image placeholder
- Two CTA buttons configured

**Slides:**
- 4 featured slides with sample content

**Footer Settings:**
- Contact email and phone
- Social media links (Facebook, Instagram, Twitter)
- WhatsApp group link
- Copyright text

---

## Adding New Admin Users

### Via Admin Dashboard (Recommended)
1. Login as existing admin
2. Navigate to admin panel
3. Use the register endpoint to create new accounts

### Via Database (Direct)

```bash
# Connect to database
psql -U root -d family_website

# Insert new admin user
INSERT INTO users (username, email, password_hash, role, is_active)
VALUES ('newadmin', 'newadmin@smith.com', '$2a$10$...hash...', 'admin', true);
```

**Note:** Password hash must be generated using bcryptjs. Use the `/api/auth/register` endpoint instead.

---

## Backing Up and Restoring

### Backup Database

```bash
# Create a backup file
pg_dump -U root family_website > family_website_backup.sql

# Backup with specific format
pg_dump -U root -F c family_website > family_website.dump
```

### Restore from Backup

```bash
# Restore from SQL file
psql -U root family_website < family_website_backup.sql

# Restore from dump file
pg_restore -U root -d family_website family_website.dump
```

### Scheduled Backups (Optional)

**On macOS/Linux:**
```bash
# Create backup script
cat > backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -U root family_website > "backups/family_website_$DATE.sql"
echo "Backup created: backups/family_website_$DATE.sql"
EOF

chmod +x backup.sh

# Schedule daily backup (add to crontab)
crontab -e
# Add: 0 2 * * * /path/to/backup.sh
```

---

## Troubleshooting

### "FATAL: database 'family_website' does not exist"

```bash
# Create the database first
psql -U root -c "CREATE DATABASE family_website;"

# Then run schema
psql -U root -d family_website -f database/schema.sql
```

### "role 'root' does not exist"

```bash
# Create the role
psql -c "CREATE ROLE root WITH LOGIN SUPERUSER PASSWORD 'jinK00s@1447a';"

# Then create database
psql -c "CREATE DATABASE family_website OWNER root;"
```

### "FATAL: Ident authentication failed"

Update `pg_hba.conf` to allow password authentication:
```bash
# Find pg_hba.conf location
psql -U root -c "SHOW config_file;"

# Edit and change 'ident' to 'md5' or 'scram-sha-256'
sudo nano /path/to/pg_hba.conf

# Restart PostgreSQL
sudo systemctl restart postgresql
```

### Connection timeout

```bash
# Verify PostgreSQL is running
pg_isready -h localhost -p 5432

# Check if port is correct
netstat -an | grep 5432
```

### Cannot drop existing tables

```bash
# Force drop database and recreate
psql -U root -c "DROP DATABASE IF EXISTS family_website CASCADE;"
psql -U root -c "CREATE DATABASE family_website;"
psql -U root -d family_website -f database/schema.sql
```

---

## Performance Optimization

### Add Indexes for Frequently Queried Columns

```sql
CREATE INDEX idx_announcements_author_id ON announcements(author_id);
CREATE INDEX idx_announcements_published ON announcements(is_published);
CREATE INDEX idx_slides_display_order ON slides(display_order);
CREATE INDEX idx_events_date ON events(date);
CREATE INDEX idx_users_username ON users(username);
```

### Monitor Database Size

```bash
# Check database size
psql -U root -d family_website -c "SELECT pg_size_pretty(pg_database_size('family_website'));"

# Check table sizes
psql -U root -d family_website -c "SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size FROM pg_tables WHERE schemaname = 'public' ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;"
```

---

## Migration Guide (Future Updates)

When you need to add new tables or columns:

1. **Create Migration File:**
   ```bash
   # New file: database/migrations/001_add_new_table.sql
   ```

2. **Apply Migration:**
   ```bash
   psql -U root -d family_website -f database/migrations/001_add_new_table.sql
   ```

3. **Document Changes:**
   - Update this file
   - Update schema.sql if making permanent changes

---

## Security Best Practices

1. **Change Default Credentials**
   - Update admin password after first login
   - Use strong passwords (mix of upper/lowercase, numbers, symbols)

2. **Enable SSL/TLS**
   ```bash
   # In PostgreSQL config
   ssl = on
   ```

3. **Regular Backups**
   - Backup weekly (or daily for production)
   - Store backups securely

4. **Access Control**
   - Use environment variables for credentials
   - Never commit `.env` file to git
   - Restrict database access to application servers only

5. **Monitor Activity**
   ```bash
   # Enable logging
   log_statement = 'all'
   log_min_duration_statement = 0
   ```

---

**Last Updated:** April 2026  
**PostgreSQL Version:** 13+  
**Schema Version:** 1.0.0
