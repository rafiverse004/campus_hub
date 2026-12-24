USE campushub;

INSERT INTO Departments (department_name) VALUES
('CSE'),
('EEE'),
('BBA'),
('English'),
('Law'),
('Civil'),
('Pharmacy');

SELECT * FROM Departments;

SELECT * FROM Skills;

INSERT INTO Users (
    student_id,
    full_name,
    email,
    password_hash,
    department_id,
    semester,
    bio
) VALUES
('202400001', 'Rahim Ahmed', 'rahim@example.com', 'DEMO_HASH_1',
 (SELECT department_id FROM Departments WHERE department_name = 'CSE'), 4,
 'Interested in programming and AI.'),

('202400002', 'Nusrat Jahan', 'nusrat@example.com', 'DEMO_HASH_2',
 (SELECT department_id FROM Departments WHERE department_name = 'EEE'), 5,
 'Interested in electronics and robotics.'),

('202400003', 'Tanvir Hasan', 'tanvir@example.com', 'DEMO_HASH_3',
 (SELECT department_id FROM Departments WHERE department_name = 'BBA'), 3,
 'Interested in business and management.'),

('202400004', 'Sadia Islam', 'sadia@example.com', 'DEMO_HASH_4',
 (SELECT department_id FROM Departments WHERE department_name = 'English'), 6,
 'Interested in literature and writing.'),

('202400005', 'Fahim Rahman', 'fahim@example.com', 'DEMO_HASH_5',
 (SELECT department_id FROM Departments WHERE department_name = 'Law'), 7,
 'Interested in legal research.'),

('202400006', 'Mim Akter', 'mim@example.com', 'DEMO_HASH_6',
 (SELECT department_id FROM Departments WHERE department_name = 'Civil'), 2,
 'Interested in civil engineering.'),

('202400007', 'Sakib Hossain', 'sakib@example.com', 'DEMO_HASH_7',
 (SELECT department_id FROM Departments WHERE department_name = 'Pharmacy'), 8,
 'Interested in research and healthcare.');

 SELECT
    Users.user_id,
    Users.student_id,
    Users.full_name,
    Users.email,
    Departments.department_name,
    Users.semester
FROM Users
JOIN Departments
    ON Users.department_id = Departments.department_id;


INSERT INTO Student_Skills (
    user_id,
    skill_id,
    skill_type,
    proficiency
) VALUES
-- Rahim
(1, 6, 'Can Teach', 'Intermediate'),
(1, 4, 'Want to Learn', 'Beginner'),

-- Nusrat
(2, 4, 'Can Teach', 'Advanced'),
(2, 6, 'Want to Learn', 'Beginner'),

-- Tanvir
(3, 10, 'Can Teach', 'Intermediate'),
(3, 7, 'Want to Learn', 'Beginner'),

-- Sadia
(4, 1, 'Can Teach', 'Advanced'),
(4, 2, 'Can Teach', 'Intermediate'),

-- Fahim
(5, 2, 'Can Teach', 'Beginner'),
(5, 8, 'Want to Learn', 'Intermediate'),

-- Mim
(6, 3, 'Can Teach', 'Intermediate'),
(6, 5, 'Want to Learn', 'Beginner'),

-- Sakib
(7, 3, 'Can Teach', 'Advanced'),
(7, 1, 'Want to Learn', 'Intermediate');


SELECT
    Users.full_name,
    Skills.skill_name,
    Student_Skills.skill_type,
    Student_Skills.proficiency
FROM Student_Skills
JOIN Users
    ON Student_Skills.user_id = Users.user_id
JOIN Skills
    ON Student_Skills.skill_id = Skills.skill_id
ORDER BY Users.user_id;

INSERT INTO Connection_Requests (
    sender_id,
    receiver_id,
    note,
    status
) VALUES
(1, 2, 'Hi! I would like to learn more about robotics.', 'Pending'),
(2, 3, 'Would you like to connect and exchange skills?', 'Accepted'),
(4, 5, 'I am interested in connecting with you.', 'Rejected'),
(6, 7, 'I would love to exchange knowledge.', 'Accepted');


INSERT INTO Notifications (
    user_id,
    notification_type,
    message
) VALUES
(2, 'Connection Request', 'Rahim Ahmed sent you a connection request.'),
(3, 'Accepted Request', 'Your connection request was accepted.'),
(6, 'New Message', 'You received a new message from Sakib Hossain.'),
(7, 'New Message', 'You received a new message from Mim Akter.');


-- Check connection requests
SELECT
    sender.full_name AS sender,
    receiver.full_name AS receiver,
    cr.status,
    cr.note
FROM Connection_Requests cr
JOIN Users sender ON cr.sender_id = sender.user_id
JOIN Users receiver ON cr.receiver_id = receiver.user_id;


-- Check messages
SELECT
    sender.full_name AS sender,
    receiver.full_name AS receiver,
    m.message_text,
    m.sent_at
FROM Messages m
JOIN Users sender ON m.sender_id = sender.user_id
JOIN Users receiver ON m.receiver_id = receiver.user_id;


-- Check notifications
SELECT
    Users.full_name,
    Notifications.notification_type,
    Notifications.message,
    Notifications.is_read
FROM Notifications
JOIN Users ON Notifications.user_id = Users.user_id;


