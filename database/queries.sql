USE campushub;

-- 1. Display all students
SELECT * FROM Users;

-- 2. Find students from CSE
SELECT *
FROM Users
WHERE department_id = (
    SELECT department_id
    FROM Departments
    WHERE department_name = 'CSE'
);

-- 3. Display students with their departments
SELECT
    Users.full_name,
    Departments.department_name
FROM Users
JOIN Departments
    ON Users.department_id = Departments.department_id;

-- 4. Count students in each department
SELECT
    Departments.department_name,
    COUNT(Users.user_id) AS total_students
FROM Departments
LEFT JOIN Users
    ON Departments.department_id = Users.department_id
GROUP BY Departments.department_name;


-- 5. Update a student's availability
UPDATE Users
SET availability = 'Busy'
WHERE user_id = 1;


-- 6. Update a student's bio
UPDATE Users
SET bio = 'Interested in Machine Learning and Research.'
WHERE user_id = 1;


-- 7. Delete a notification
DELETE FROM Notifications
WHERE notification_id = 1;


-- 8. Verify the changes
SELECT * FROM Users
WHERE user_id = 1;

SELECT * FROM Notifications;


-- 9. Demonstrate ROLLBACK
START TRANSACTION;

UPDATE Users
SET availability = 'Unavailable'
WHERE user_id = 1;

ROLLBACK;


-- 10. Demonstrate COMMIT
START TRANSACTION;

UPDATE Users
SET availability = 'Available'
WHERE user_id = 1;

COMMIT;


-- 11. Verify the final result
SELECT user_id, full_name, availability
FROM Users
WHERE user_id = 1;

-- 12. Find students who can teach AI & Machine Learning
SELECT
    Users.full_name,
    Departments.department_name,
    Student_Skills.proficiency
FROM Student_Skills
JOIN Users
    ON Student_Skills.user_id = Users.user_id
JOIN Departments
    ON Users.department_id = Departments.department_id
JOIN Skills
    ON Student_Skills.skill_id = Skills.skill_id
WHERE Skills.skill_name = 'AI & Machine Learning'
AND Student_Skills.skill_type = 'Can Teach';


-- 13. Find students who want to learn Web Development
SELECT
    Users.full_name,
    Student_Skills.proficiency
FROM Student_Skills
JOIN Users
    ON Student_Skills.user_id = Users.user_id
JOIN Skills
    ON Student_Skills.skill_id = Skills.skill_id
WHERE Skills.skill_name = 'Web Development'
AND Student_Skills.skill_type = 'Want to Learn';


-- 14. Count how many students are interested in each skill
SELECT
    Skills.skill_name,
    COUNT(Student_Skills.user_id) AS total_students
FROM Skills
JOIN Student_Skills
    ON Skills.skill_id = Student_Skills.skill_id
GROUP BY Skills.skill_id, Skills.skill_name
ORDER BY total_students DESC;


-- 15. Find skills with at least 2 student entries
SELECT
    Skills.skill_name,
    COUNT(Student_Skills.user_id) AS total_students
FROM Skills
JOIN Student_Skills
    ON Skills.skill_id = Student_Skills.skill_id
GROUP BY Skills.skill_id, Skills.skill_name
HAVING COUNT(Student_Skills.user_id) >= 2;


-- 16. Display accepted connections
SELECT
    sender.full_name AS student_1,
    receiver.full_name AS student_2,
    cr.created_at AS connection_date
FROM Connection_Requests cr
JOIN Users sender
    ON cr.sender_id = sender.user_id
JOIN Users receiver
    ON cr.receiver_id = receiver.user_id
WHERE cr.status = 'Accepted';


