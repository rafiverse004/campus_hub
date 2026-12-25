USE campushub;

-- ==========================================
-- 1. INSERT DEPARTMENTS
-- ==========================================

INSERT IGNORE INTO Departments (department_name) VALUES
('CSE'),
('EEE'),
('BBA'),
('English'),
('Law'),
('Civil'),
('Pharmacy');


-- Skills (same list the frontend uses)
INSERT IGNORE INTO Skills (skill_name) VALUES
('Literature Review & Research'),
('Academic Writing & Paper Writing'),
('Data Analysis & Statistics'),
('Programming & Competitive Programming'),
('Web Development'),
('AI & Machine Learning'),
('Graphic Design & UI/UX'),
('Presentation & Public Speaking'),
('Video Editing & Content Creation'),
('Productivity & Office Tools');


-- ==========================================
-- 2. VERIFY DEPARTMENTS AND SKILLS
-- ==========================================

SELECT * FROM Departments;
SELECT * FROM Skills;


-- ==========================================
-- 3. INSERT SAMPLE STUDENTS
-- ==========================================

INSERT IGNORE INTO Users (
    student_id,
    full_name,
    email,
    password_hash,
    department_id,
    semester,
    bio
) VALUES
('202400001', 'Rahim Ahmed', 'rahim@example.com', '$2y$10$yTxLXWHJ8yDb5UfGlHxoNek8sj2GW/sUtcxVoCwpPyQarvkOh7HAq',
 (SELECT department_id FROM Departments WHERE department_name = 'CSE'), 4,
 'Interested in programming and AI.'),

('202400002', 'Nusrat Jahan', 'nusrat@example.com', '$2y$10$yTxLXWHJ8yDb5UfGlHxoNek8sj2GW/sUtcxVoCwpPyQarvkOh7HAq',
 (SELECT department_id FROM Departments WHERE department_name = 'EEE'), 5,
 'Interested in electronics and robotics.'),

('202400003', 'Tanvir Hasan', 'tanvir@example.com', '$2y$10$yTxLXWHJ8yDb5UfGlHxoNek8sj2GW/sUtcxVoCwpPyQarvkOh7HAq',
 (SELECT department_id FROM Departments WHERE department_name = 'BBA'), 3,
 'Interested in business and management.'),

('202400004', 'Sadia Islam', 'sadia@example.com', '$2y$10$yTxLXWHJ8yDb5UfGlHxoNek8sj2GW/sUtcxVoCwpPyQarvkOh7HAq',
 (SELECT department_id FROM Departments WHERE department_name = 'English'), 6,
 'Interested in literature and writing.'),

('202400005', 'Fahim Rahman', 'fahim@example.com', '$2y$10$yTxLXWHJ8yDb5UfGlHxoNek8sj2GW/sUtcxVoCwpPyQarvkOh7HAq',
 (SELECT department_id FROM Departments WHERE department_name = 'Law'), 7,
 'Interested in legal research.'),

('202400006', 'Mim Akter', 'mim@example.com', '$2y$10$yTxLXWHJ8yDb5UfGlHxoNek8sj2GW/sUtcxVoCwpPyQarvkOh7HAq',
 (SELECT department_id FROM Departments WHERE department_name = 'Civil'), 2,
 'Interested in civil engineering.'),

('202400007', 'Sakib Hossain', 'sakib@example.com', '$2y$10$yTxLXWHJ8yDb5UfGlHxoNek8sj2GW/sUtcxVoCwpPyQarvkOh7HAq',
 (SELECT department_id FROM Departments WHERE department_name = 'Pharmacy'), 8,
 'Interested in research and healthcare.');


-- Demo passwords: students use Student@123, the admin uses Admin@123.
-- The UPDATE also repairs a database that was seeded with the old placeholders.
UPDATE Users SET password_hash = '$2y$10$yTxLXWHJ8yDb5UfGlHxoNek8sj2GW/sUtcxVoCwpPyQarvkOh7HAq'
WHERE password_hash LIKE 'DEMO\_HASH\_%';

INSERT IGNORE INTO Users
    (student_id, full_name, email, password_hash, department_id, semester, role)
VALUES
    ('202400000', 'CampusHub Admin', 'admin@example.com', '$2y$10$G2LQSojO4YVsQAQXiiJYKuIlO/2XOoxWhbak1/F.2YFkdQjk3sW62',
     (SELECT department_id FROM Departments WHERE department_name = 'CSE'), 1, 'Admin');


-- ==========================================
-- 4. VERIFY STUDENTS
-- ==========================================

SELECT
    u.user_id,
    u.student_id,
    u.full_name,
    u.email,
    d.department_name,
    u.semester
FROM Users u
JOIN Departments d
    ON u.department_id = d.department_id;


-- ==========================================
-- 5. INSERT STUDENT SKILLS
-- ==========================================

INSERT IGNORE INTO Student_Skills (
    user_id,
    skill_id,
    skill_type,
    proficiency
)
SELECT
    u.user_id,
    s.skill_id,
    v.skill_type,
    v.proficiency
FROM (
    SELECT '202400001' AS student_id, 'AI & Machine Learning' AS skill_name,
           'Can Teach' AS skill_type, 'Intermediate' AS proficiency
    UNION ALL
    SELECT '202400001', 'Programming & Competitive Programming',
           'Want to Learn', 'Beginner'
    UNION ALL
    SELECT '202400002', 'Programming & Competitive Programming',
           'Can Teach', 'Advanced'
    UNION ALL
    SELECT '202400002', 'AI & Machine Learning',
           'Want to Learn', 'Beginner'
    UNION ALL
    SELECT '202400003', 'Productivity & Office Tools',
           'Can Teach', 'Intermediate'
    UNION ALL
    SELECT '202400003', 'Graphic Design & UI/UX',
           'Want to Learn', 'Beginner'
    UNION ALL
    SELECT '202400004', 'Literature Review & Research',
           'Can Teach', 'Advanced'
    UNION ALL
    SELECT '202400004', 'Academic Writing & Paper Writing',
           'Can Teach', 'Intermediate'
    UNION ALL
    SELECT '202400005', 'Academic Writing & Paper Writing',
           'Can Teach', 'Beginner'
    UNION ALL
    SELECT '202400005', 'Presentation & Public Speaking',
           'Want to Learn', 'Intermediate'
    UNION ALL
    SELECT '202400006', 'Data Analysis & Statistics',
           'Can Teach', 'Intermediate'
    UNION ALL
    SELECT '202400006', 'Web Development',
           'Want to Learn', 'Beginner'
    UNION ALL
    SELECT '202400007', 'Data Analysis & Statistics',
           'Can Teach', 'Advanced'
    UNION ALL
    SELECT '202400007', 'Literature Review & Research',
           'Want to Learn', 'Intermediate'
) AS v
JOIN Users u ON u.student_id = v.student_id
JOIN Skills s ON s.skill_name = v.skill_name
WHERE NOT EXISTS (
    SELECT 1
    FROM Student_Skills ss
    WHERE ss.user_id = u.user_id
      AND ss.skill_id = s.skill_id
      AND ss.skill_type = v.skill_type
);


-- ==========================================
-- 6. VERIFY STUDENT SKILLS
-- ==========================================

SELECT
    u.full_name,
    s.skill_name,
    ss.skill_type,
    ss.proficiency
FROM Student_Skills ss
JOIN Users u ON ss.user_id = u.user_id
JOIN Skills s ON ss.skill_id = s.skill_id
ORDER BY u.user_id;


-- ==========================================
-- 7. INSERT CONNECTION REQUESTS
-- ==========================================

INSERT INTO Connection_Requests (
    sender_id,
    receiver_id,
    note,
    status
)
SELECT
    sender.user_id,
    receiver.user_id,
    v.note,
    v.status
FROM (
    SELECT '202400001' AS sender_id, '202400002' AS receiver_id,
           'Hi! I would like to learn more about robotics.' AS note,
           'Pending' AS status
    UNION ALL
    SELECT '202400002', '202400003',
           'Would you like to connect and exchange skills?', 'Accepted'
    UNION ALL
    SELECT '202400004', '202400005',
           'I am interested in connecting with you.', 'Rejected'
    UNION ALL
    SELECT '202400006', '202400007',
           'I would love to exchange knowledge.', 'Accepted'
) AS v
JOIN Users sender ON sender.student_id = v.sender_id
JOIN Users receiver ON receiver.student_id = v.receiver_id
WHERE NOT EXISTS (
    SELECT 1
    FROM Connection_Requests cr
    WHERE cr.sender_id = sender.user_id
      AND cr.receiver_id = receiver.user_id
      AND cr.status = v.status
);


-- ==========================================
-- 8. INSERT SAMPLE MESSAGES
-- ==========================================

INSERT INTO Messages (
    sender_id,
    receiver_id,
    message_text
)
SELECT
    sender.user_id,
    receiver.user_id,
    v.message_text
FROM (
    SELECT '202400002' AS sender_id, '202400003' AS receiver_id,
           'Hi Tanvir! I would love to exchange knowledge.' AS message_text
    UNION ALL
    SELECT '202400003', '202400002',
           'Sure! I would be happy to help.'
    UNION ALL
    SELECT '202400006', '202400007',
           'Hello! Are you interested in discussing research?'
    UNION ALL
    SELECT '202400007', '202400006',
           'Yes! Let us discuss it.'
) AS v
JOIN Users sender ON sender.student_id = v.sender_id
JOIN Users receiver ON receiver.student_id = v.receiver_id
WHERE NOT EXISTS (
    SELECT 1
    FROM Messages m
    WHERE m.sender_id = sender.user_id
      AND m.receiver_id = receiver.user_id
      AND m.message_text = v.message_text
);


-- ==========================================
-- 9. INSERT NOTIFICATIONS
-- ==========================================

INSERT INTO Notifications (
    user_id,
    notification_type,
    message
)
SELECT
    u.user_id,
    v.notification_type,
    v.message
FROM (
    SELECT '202400002' AS student_id,
           'Connection Request' AS notification_type,
           'Rahim Ahmed sent you a connection request.' AS message
    UNION ALL
    SELECT '202400002', 'Accepted Request',
           'Your connection request was accepted.'
    UNION ALL
    SELECT '202400006', 'New Message',
           'You received a new message from Sakib Hossain.'
    UNION ALL
    SELECT '202400007', 'New Message',
           'You received a new message from Mim Akter.'
) AS v
JOIN Users u ON u.student_id = v.student_id
WHERE NOT EXISTS (
    SELECT 1
    FROM Notifications n
    WHERE n.user_id = u.user_id
      AND n.notification_type = v.notification_type
      AND n.message = v.message
);


-- ==========================================
-- 10. VERIFY CONNECTION REQUESTS
-- ==========================================

SELECT
    sender.full_name AS sender,
    receiver.full_name AS receiver,
    cr.status,
    cr.note
FROM Connection_Requests cr
JOIN Users sender ON cr.sender_id = sender.user_id
JOIN Users receiver ON cr.receiver_id = receiver.user_id;


-- ==========================================
-- 11. VERIFY MESSAGES
-- ==========================================

SELECT
    sender.full_name AS sender,
    receiver.full_name AS receiver,
    m.message_text,
    m.sent_at
FROM Messages m
JOIN Users sender ON m.sender_id = sender.user_id
JOIN Users receiver ON m.receiver_id = receiver.user_id;


-- ==========================================
-- 12. VERIFY NOTIFICATIONS
-- ==========================================

SELECT
    u.full_name,
    n.notification_type,
    n.message,
    n.is_read
FROM Notifications n
JOIN Users u ON n.user_id = u.user_id;