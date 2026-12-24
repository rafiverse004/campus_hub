<?php

session_start();

header("Content-Type: application/json");

require_once __DIR__ . "/../config/database.php";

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

    $current_user = $_SESSION["user_id"];

    // Search filters
    $search = trim($_GET["search"] ?? "");
    $department_id = $_GET["department_id"] ?? "";
    $skill_id = $_GET["skill_id"] ?? "";
    $skill_type = $_GET["skill_type"] ?? "";
    $availability = $_GET["availability"] ?? "";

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

    if ($search !== "") {
        $sql .= " AND u.full_name LIKE ?";
        $params[] = "%$search%";
    }

    if ($department_id !== "") {
        $sql .= " AND u.department_id = ?";
        $params[] = $department_id;
    }

    if ($availability !== "") {
        $sql .= " AND u.availability = ?";
        $params[] = $availability;
    }

    if ($skill_id !== "") {

        $sql .= "
            AND EXISTS (
                SELECT 1
                FROM Student_Skills ss
                WHERE ss.user_id = u.user_id
                AND ss.skill_id = ?
        ";

        $params[] = $skill_id;

        if ($skill_type !== "") {
            $sql .= " AND ss.skill_type = ?";
            $params[] = $skill_type;
        }

        $sql .= ")";
    }

    $sql .= " ORDER BY u.full_name";

    $stmt = $conn->prepare($sql);
    $stmt->execute($params);

    $students = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Retrieve skills for discovered students
    if (!empty($students)) {

        $user_ids = array_column($students, "user_id");

        $placeholders = implode(",", array_fill(0, count($user_ids), "?"));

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