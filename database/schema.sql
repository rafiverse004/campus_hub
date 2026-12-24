-- ==========================================
-- CAMPUSHUB DATABASE
-- ==========================================

CREATE DATABASE IF NOT EXISTS campushub
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE campushub;


-- ==========================================
-- 1. DEPARTMENTS TABLE
-- ==========================================

CREATE TABLE Departments (
    department_id INT AUTO_INCREMENT PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;


-- ==========================================
-- 2. USERS TABLE
-- ==========================================

CREATE TABLE Users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,

    student_id CHAR(9) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,

    profile_picture VARCHAR(255),

    department_id INT NOT NULL,
    semester TINYINT NOT NULL,

    bio TEXT,
    github_link VARCHAR(255),

    availability ENUM(
        'Available',
        'Busy',
        'Unavailable'
    ) NOT NULL DEFAULT 'Available',

    role ENUM(
        'Student',
        'Admin'
    ) NOT NULL DEFAULT 'Student',

    account_status ENUM(
        'Active',
        'Inactive'
    ) NOT NULL DEFAULT 'Active',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_users_department
        FOREIGN KEY (department_id)
        REFERENCES Departments(department_id),

    CONSTRAINT chk_student_id
        CHECK (student_id REGEXP '^[0-9]{9}$'),

    CONSTRAINT chk_semester
        CHECK (semester BETWEEN 1 AND 12)
) ENGINE=InnoDB;


-- ==========================================
-- 3. SKILLS TABLE
-- ==========================================

CREATE TABLE Skills (
    skill_id INT AUTO_INCREMENT PRIMARY KEY,
    skill_name VARCHAR(150) NOT NULL UNIQUE
) ENGINE=InnoDB;


-- ==========================================
-- 4. STUDENT_SKILLS TABLE
-- ==========================================

CREATE TABLE Student_Skills (
    student_skill_id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,
    skill_id INT NOT NULL,

    skill_type ENUM(
        'Can Teach',
        'Want to Learn'
    ) NOT NULL,

    proficiency ENUM(
        'Beginner',
        'Intermediate',
        'Advanced'
    ) NOT NULL,

    CONSTRAINT fk_student_skills_user
        FOREIGN KEY (user_id)
        REFERENCES Users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_student_skills_skill
        FOREIGN KEY (skill_id)
        REFERENCES Skills(skill_id)
        ON DELETE RESTRICT,

    CONSTRAINT uq_student_skill
        UNIQUE (user_id, skill_id, skill_type)
) ENGINE=InnoDB;


-- ==========================================
-- 5. CONNECTION_REQUESTS TABLE
-- ==========================================

CREATE TABLE Connection_Requests (
    request_id INT AUTO_INCREMENT PRIMARY KEY,

    sender_id INT NOT NULL,
    receiver_id INT NOT NULL,

    note VARCHAR(500),

    status ENUM(
        'Pending',
        'Accepted',
        'Rejected',
        'Cancelled'
    ) NOT NULL DEFAULT 'Pending',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_requests_sender
        FOREIGN KEY (sender_id)
        REFERENCES Users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_requests_receiver
        FOREIGN KEY (receiver_id)
        REFERENCES Users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT chk_request_not_self
        CHECK (sender_id <> receiver_id)
) ENGINE=InnoDB;


-- ==========================================
-- 6. MESSAGES TABLE
-- ==========================================

CREATE TABLE Messages (
    message_id INT AUTO_INCREMENT PRIMARY KEY,

    sender_id INT NOT NULL,
    receiver_id INT NOT NULL,

    message_text TEXT NOT NULL,

    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    is_read BOOLEAN NOT NULL DEFAULT FALSE,

    CONSTRAINT fk_messages_sender
        FOREIGN KEY (sender_id)
        REFERENCES Users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_messages_receiver
        FOREIGN KEY (receiver_id)
        REFERENCES Users(user_id)
        ON DELETE CASCADE,

    CONSTRAINT chk_message_not_self
        CHECK (sender_id <> receiver_id)
) ENGINE=InnoDB;


-- ==========================================
-- 7. NOTIFICATIONS TABLE
-- ==========================================

CREATE TABLE Notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,

    notification_type ENUM(
        'Connection Request',
        'Accepted Request',
        'New Message'
    ) NOT NULL,

    message VARCHAR(255) NOT NULL,

    is_read BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_notifications_user
        FOREIGN KEY (user_id)
        REFERENCES Users(user_id)
        ON DELETE CASCADE
) ENGINE=InnoDB;