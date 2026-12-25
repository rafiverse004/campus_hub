<?php

require_once __DIR__ . "/../config/cors.php";

session_start();

header("Content-Type: application/json");

require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/../config/auth.php";

// Check admin authentication
if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Please log in first"
    ]);
    exit;
}

$database = new Database();
$conn = $database->connect();

// The role is read from the database, not trusted from an old session
if (requireActiveUser($conn)["role"] !== "Admin") {
    http_response_code(403);
    echo json_encode([
        "success" => false,
        "message" => "Admin access required"
    ]);
    exit;
}

$method = $_SERVER["REQUEST_METHOD"];

try {

    // GET: View students and skills
    if ($method === "GET") {

        $type = $_GET["type"] ?? "students";

        if ($type === "students") {

            $stmt = $conn->query("
                SELECT
                    u.user_id,
                    u.student_id,
                    u.full_name,
                    u.email,
                    d.department_name,
                    u.semester,
                    u.role,
                    u.account_status,
                    u.created_at
                FROM Users u
                JOIN Departments d
                    ON u.department_id = d.department_id
                WHERE u.role = 'Student'
                ORDER BY u.created_at DESC
            ");

            $result = $stmt->fetchAll(PDO::FETCH_ASSOC);

        } elseif ($type === "skills") {

            $stmt = $conn->query("
                SELECT
                    s.skill_id,
                    s.skill_name,
                    COUNT(ss.student_skill_id) AS total_students
                FROM Skills s
                LEFT JOIN Student_Skills ss
                    ON s.skill_id = ss.skill_id
                GROUP BY s.skill_id, s.skill_name
                ORDER BY s.skill_name
            ");

            $result = $stmt->fetchAll(PDO::FETCH_ASSOC);

        } else {

            throw new InvalidArgumentException("Invalid data type");
        }

        echo json_encode([
            "success" => true,
            "data" => $result
        ]);

        exit;
    }


    // POST: Add a new skill
    if ($method === "POST") {

        $data = json_decode(file_get_contents("php://input"), true);

        if (
            !is_array($data) ||
            empty($data["skill_name"])
        ) {
            throw new InvalidArgumentException("Skill name is required");
        }

        $skill_name = trim($data["skill_name"]);

        if (strlen($skill_name) > 150) {
            throw new InvalidArgumentException("Skill name is too long");
        }

        $stmt = $conn->prepare("
            INSERT INTO Skills (skill_name)
            VALUES (?)
        ");

        $stmt->execute([$skill_name]);

        http_response_code(201);

        echo json_encode([
            "success" => true,
            "message" => "Skill added successfully"
        ]);

        exit;
    }


    // PATCH: Activate or deactivate student
    if ($method === "PATCH") {

        $data = json_decode(file_get_contents("php://input"), true);

        if (
            empty($data["user_id"]) ||
            empty($data["account_status"])
        ) {
            throw new InvalidArgumentException(
                "User ID and account status are required"
            );
        }

        if (!in_array(
            $data["account_status"],
            ["Active", "Inactive"],
            true
        )) {
            throw new InvalidArgumentException("Invalid account status");
        }

        $stmt = $conn->prepare("
            UPDATE Users
            SET account_status = ?
            WHERE user_id = ?
            AND role = 'Student'
        ");

        $stmt->execute([
            $data["account_status"],
            $data["user_id"]
        ]);

        if ($stmt->rowCount() === 0) {

            $check = $conn->prepare("
                SELECT user_id, account_status
                FROM Users
                WHERE user_id = ?
                AND role = 'Student'
            ");

            $check->execute([$data["user_id"]]);

            $student = $check->fetch(PDO::FETCH_ASSOC);

            if (!$student) {
                http_response_code(404);
                echo json_encode([
                    "success" => false,
                    "message" => "Student not found"
                ]);
                exit;
            }
        }

        echo json_encode([
            "success" => true,
            "message" => "Account status updated"
        ]);

        exit;
    }


    // DELETE: Remove a predefined skill
    if ($method === "DELETE") {

        $data = json_decode(file_get_contents("php://input"), true);

        if (empty($data["skill_id"])) {
            throw new InvalidArgumentException("Skill ID is required");
        }

        $stmt = $conn->prepare("
            DELETE FROM Skills
            WHERE skill_id = ?
        ");

        $stmt->execute([$data["skill_id"]]);

        if ($stmt->rowCount() === 0) {
            http_response_code(404);
            echo json_encode([
                "success" => false,
                "message" => "Skill not found"
            ]);
            exit;
        }

        echo json_encode([
            "success" => true,
            "message" => "Skill removed successfully"
        ]);

        exit;
    }


    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Method not allowed"
    ]);

} catch (InvalidArgumentException $e) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);

} catch (PDOException $e) {

    if ($e->getCode() == "23000") {
        http_response_code(409);

        echo json_encode([
            "success" => false,
            "message" => "This skill already exists or is currently in use"
        ]);

    } else {
        http_response_code(500);

        echo json_encode([
            "success" => false,
            "message" => "Admin operation failed"
        ]);
    }
}