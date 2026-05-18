-- Family Website Database Schema

-- Create database
CREATE DATABASE family_website;

-- Use the database
\c family_website;

-- Members table
CREATE TABLE members (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    relationship VARCHAR(100),
    bio TEXT,
    profile_image_url TEXT,
    memorial_audio_url TEXT,
    gender VARCHAR(50),
    birth_date DATE,
    death_date DATE,
    is_alive BOOLEAN DEFAULT true,
    is_root_ancestor BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Events table
CREATE TABLE events (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    time TIME,
    location VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- News table
CREATE TABLE news (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    author_id INTEGER REFERENCES members(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Contributions table
CREATE TABLE contributions (
    id SERIAL PRIMARY KEY,
    member_id INTEGER REFERENCES members(id),
    type VARCHAR(100) NOT NULL, -- e.g., 'donation', 'volunteer', 'event'
    description TEXT,
    amount DECIMAL(10,2),
    date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Family tree relationships
CREATE TABLE family_relationships (
    id SERIAL PRIMARY KEY,
    person1_id INTEGER REFERENCES members(id),
    person2_id INTEGER REFERENCES members(id),
    relationship_type VARCHAR(100) NOT NULL, -- e.g., 'parent', 'child', 'spouse', 'sibling'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(500) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin', -- 'admin', 'editor'
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Family User Access Requests
CREATE TABLE family_users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50),
    password_hash VARCHAR(500) NOT NULL,
    note TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    session_version INTEGER DEFAULT 0,
    active_session_id VARCHAR(120),
    active_session_started_at TIMESTAMP,
    active_session_expires_at TIMESTAMP,
    last_login_ip VARCHAR(120),
    last_login_user_agent TEXT,
    approved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Homepage Content table
CREATE TABLE homepage_content (
    id SERIAL PRIMARY KEY,
    hero_title VARCHAR(255),
    hero_description TEXT,
    hero_image_url TEXT,
    hero_button1_text VARCHAR(100),
    hero_button1_link VARCHAR(255),
    hero_button2_text VARCHAR(100),
    hero_button2_link VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Homepage Cards table
CREATE TABLE homepage_cards (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    link_url VARCHAR(255),
    display_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Slides table
CREATE TABLE slides (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    image_url TEXT,
    image_fit VARCHAR(20) DEFAULT 'auto',
    display_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Announcements table
CREATE TABLE announcements (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    author_id INTEGER REFERENCES users(id),
    is_published BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sidebar Links table
CREATE TABLE sidebar_links (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    url TEXT,
    link_type VARCHAR(50), -- 'quick_link', 'announcement', 'event', 'contact'
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Footer Settings table
CREATE TABLE footer_settings (
    id SERIAL PRIMARY KEY,
    contact_email VARCHAR(255),
    contact_phone VARCHAR(20),
    whatsapp_link TEXT,
    facebook_link TEXT,
    instagram_link TEXT,
    twitter_link TEXT,
    copyright_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT INTO members (name, email, relationship, bio) VALUES
('John Smith', 'john@smith.com', 'Patriarch', 'Family patriarch and founder of Smith Enterprises'),
('Jane Smith', 'jane@smith.com', 'Matriarch', 'Loving wife and mother of three'),
('Mike Smith', 'mike@smith.com', 'Son', 'Software engineer and family tech guru'),
('Sarah Johnson', 'sarah@smith.com', 'Daughter', 'Artist and community volunteer');

INSERT INTO events (title, description, date, location) VALUES
('Annual Family Reunion', 'Join us for our annual family gathering', '2024-07-04', 'Smith Family Park'),
('Monthly Family Meeting', 'Discuss family matters and upcoming events', '2024-06-15', 'Community Center'),
('Christmas Party', 'Holiday celebration with all family members', '2024-12-25', 'Grandma Smiths House');

INSERT INTO news (title, content, author_id) VALUES
('New Family Member Born!', 'Congratulations to the Johnson family on the arrival of baby Emma!', 4),
('Family Business Expansion', 'Smith Enterprises announces new office opening', 1),
('Charity Drive Success', 'Family raises $25,000 for local food bank', 2);

INSERT INTO contributions (member_id, type, description, amount, date) VALUES
(1, 'donation', 'Annual charity donation', 5000.00, '2024-01-15'),
(2, 'volunteer', 'Community center volunteering', NULL, '2024-02-10'),
(3, 'donation', 'School fundraiser contribution', 1000.00, '2024-03-20'),
(4, 'volunteer', 'Art workshop for kids', NULL, '2024-04-05');

-- Insert admin user (password: admin123 - change this in production!)
-- Note: Use bcryptjs to hash passwords: bcrypt.hash('admin123', 10)
INSERT INTO users (username, email, password_hash, role, is_active) VALUES
('admin', 'admin@smith.com', '$2a$10$YIjlrKxNyVQwI8/FI5iZCeYb2GqU0aVUNTc5C7L5q5v4lG0kF6Vmy', 'admin', true);

-- Insert homepage content
INSERT INTO homepage_content (hero_title, hero_description, hero_image_url, hero_button1_text, hero_button1_link, hero_button2_text, hero_button2_link) VALUES
('Welcome to the Smith Family Network', 'Connecting generations through shared stories, values, and celebrations.', 'https://via.placeholder.com/1200x600?text=Family+Background', 'Explore Family Tree', '/family-tree', 'Join Family Network', '/contact');

-- Insert homepage cards
INSERT INTO homepage_cards (title, content, link_url, display_order, is_active) VALUES
('About the Family', 'Learn about the family story, shared values, history, and the purpose of this family network.', '/about-family', 1, true),
('Family Tree', 'Explore the family tree from the main ancestor, including wives, branches, children, and later generations.', '/family-tree', 2, true),
('Family Members', 'View approved family member profiles, living members, and loved ones remembered with respect.', '/members', 3, true),
('Announcements', 'Read the latest family updates, committee notices, and important messages for members.', '/news', 4, true),
('Upcoming Events', 'Follow upcoming family meetings, reunions, programs, and important family dates.', '/events', 5, true),
('Contributions', 'Track family support, donations, volunteer work, services, and shared contributions.', '/contributions', 6, true);

-- Insert sample slides
INSERT INTO slides (title, content, image_url, display_order) VALUES
('Family Announcement', 'Join us for the annual family reunion this summer!', 'https://via.placeholder.com/400x200?text=Family+Reunion', 0),
('Upcoming Meeting', 'Monthly family meeting scheduled for next Saturday.', 'https://via.placeholder.com/400x200?text=Family+Meeting', 1),
('Important News', 'New family member born! Congratulations to the Johnsons.', 'https://via.placeholder.com/400x200?text=New+Member', 2),
('Featured Elder', 'Meet Grandma Smith, our family historian.', 'https://via.placeholder.com/400x200?text=Grandma+Smith', 3);

-- Insert sidebar quick links
INSERT INTO sidebar_links (title, url, link_type, display_order, is_active) VALUES
('Family Tree', '/family-tree', 'quick_link', 0, true),
('Members Directory', '/members', 'quick_link', 1, true),
('Latest News', '/news', 'quick_link', 2, true),
('Events Calendar', '/events', 'quick_link', 3, true);

-- Insert footer settings
INSERT INTO footer_settings (contact_email, contact_phone, whatsapp_link, facebook_link, instagram_link, twitter_link, copyright_text) VALUES
('voiphandy@gmail.com', '+15879747974', '', '', '', '', '© 2026 Badiyow Family Network. All rights reserved.');
