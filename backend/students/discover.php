<?php

require_once __DIR__ . "/../config/cors.php";

session_start();

header("Content-Type: application/json");

require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/../config/auth.php";

if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Please log in first"
    ]);
    exit;
}

try {

    $database = new Database();
    $conn = $database->connect();
    requireActiveUser($conn);

    $current_user = $_SESSION["user_id"];

    // Search filters
    $search = trim($_GET["search"] ?? "");
    $department_id = $_GET["department_id"] ?? "";
    $skill_id = $_GET["skill_id"] ?? "";
    $availability = $_GET["availability"] ?? "";
    $semester = $_GET["semester"] ?? "";
    $student_id = $_GET["user_id"] ?? "";

    $sql = "
        SELECT
            u.user_id,
            u.full_name,
            u.profile_picture,
            u.department_id,
            d.department_name,
            u.semester,
            u.bio,
            u.github_link,
            u.availability
        FROM Users u
        JOIN Departments d
            ON u.department_id = d.department_id
        WHERE u.user_id != ?
        AND u.role = 'Student'
        AND u.account_status = 'Active'
    ";

    $params = [$current_user];

    // Filter by specific student
if ($student_id !== "") {
    $sql .= " AND u.user_id = ?";
    $params[] = $student_id;
}

    // Search by student name
    if ($search !== "") {
        $sql .= " AND u.full_name LIKE ?";
        $params[] = "%$search%";
    }

    // Filter by department
    if ($department_id !== "") {
        $sql .= " AND u.department_id = ?";
        $params[] = $department_id;
    }

    // Filter by semester
    if ($semester !== "") {
        $sql .= " AND u.semester = ?";
        $params[] = $semester;
    }

    // Filter by availability
    if ($availability !== "") {
        $sql .= " AND u.availability = ?";
        $params[] = $availability;
    }

    // Filter by skills students can teach
    if ($skill_id !== "") {

        $sql .= "
            AND EXISTS (
                SELECT 1
                FROM Student_Skills ss
                WHERE ss.user_id = u.user_id
                AND ss.skill_id = ?
                AND ss.skill_type = 'Can Teach'
            )
        ";

        $params[] = $skill_id;
    }

    $sql .= " ORDER BY u.full_name";

    $stmt = $conn->prepare($sql);
    $stmt->execute($params);

    $students = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Retrieve skills for discovered students
    if (!empty($students)) {

        $user_ids = array_column($students, "user_id");

        $placeholders = implode(
            ",",
            array_fill(0, count($user_ids), "?")
        );

        $skill_stmt = $conn->prepare("
            SELECT
                ss.user_id,
                ss.skill_id,
                s.skill_name,
                ss.skill_type,
                ss.proficiency
            FROM Student_Skills ss
            JOIN Skills s
                ON ss.skill_id = s.skill_id
            WHERE ss.user_id IN ($placeholders)
            ORDER BY s.skill_name
        ");

        $skill_stmt->execute($user_ids);

        $all_skills = $skill_stmt->fetchAll(PDO::FETCH_ASSOC);

        // Attach skills to each student
        foreach ($students as &$student) {

            $student["skills"] = [];

            foreach ($all_skills as $skill) {

                if ($skill["user_id"] == $student["user_id"]) {
                    $student["skills"][] = $skill;
                }
            }
        }

        unset($student);
    }

    echo json_encode([
        "success" => true,
        "total_students" => count($students),
        "students" => $students
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve students"
    ]);
}