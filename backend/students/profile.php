<?php

require_once __DIR__ . "/../config/cors.php";

session_start();

header("Content-Type: application/json");

require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/../config/auth.php";

// Check login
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
requireActiveUser($conn);

$user_id = $_SESSION["user_id"];

$method = $_SERVER["REQUEST_METHOD"];

try {

    // GET: Retrieve profile
    if ($method === "GET") {

        $stmt = $conn->prepare("
            SELECT
                u.user_id,
                u.student_id,
                u.full_name,
                u.email,
                u.profile_picture,
                u.department_id,
                d.department_name,
                u.semester,
                u.bio,
                u.github_link,
                u.availability,
                u.role
            FROM Users u
            JOIN Departments d
                ON u.department_id = d.department_id
            WHERE u.user_id = ?
        ");

        $stmt->execute([$user_id]);

        $profile = $stmt->fetch(PDO::FETCH_ASSOC);

        echo json_encode([
            "success" => true,
            "profile" => $profile
        ]);

        exit;
    }

    // PUT: Update profile
    if ($method === "PUT") {

        $data = json_decode(file_get_contents("php://input"), true);

        if (!is_array($data) || empty($data)) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "No profile data provided"
            ]);
            exit;
        }

        $allowed_fields = [
            "full_name",
            "student_id",
            "department_id",
            "semester",
            "bio",
            "github_link",
            "availability"
        ];

        $updates = [];
        $values = [];

        foreach ($allowed_fields as $field) {

            if (!array_key_exists($field, $data)) {
                continue;
            }

            $value = $data[$field];

            if ($field === "full_name" && trim((string)$value) === "") {
                throw new InvalidArgumentException("Full name cannot be empty");
            }

            if ($field === "student_id" &&
                !preg_match('/^[0-9]{9}$/', (string)$value)) {
                throw new InvalidArgumentException("Student ID must contain exactly 9 digits");
            }

            if ($field === "semester" &&
                (!filter_var($value, FILTER_VALIDATE_INT) ||
                 $value < 1 || $value > 12)) {
                throw new InvalidArgumentException("Semester must be between 1 and 12");
            }

            if ($field === "availability" &&
                !in_array($value, ["Available", "Busy", "Unavailable"], true)) {
                throw new InvalidArgumentException("Invalid availability value");
            }

            if ($field === "department_id") {
                $check = $conn->prepare(
                    "SELECT department_id FROM Departments WHERE department_id = ?"
                );

                $check->execute([$value]);

                if (!$check->fetch()) {
                    throw new InvalidArgumentException("Invalid department");
                }
            }

            if ($field === "github_link" && $value !== null && $value !== "") {
                if (!is_string($value) || !preg_match('#^https://github\.com/[\w-]+/?$#D', $value)) {
                    throw new InvalidArgumentException("Invalid GitHub URL");
                }
            }

            $updates[] = "$field = ?";
            $values[] = $value;
        }

        if (empty($updates)) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "No valid fields provided"
            ]);
            exit;
        }

        $values[] = $user_id;

        $sql = "UPDATE Users SET " .
               implode(", ", $updates) .
               " WHERE user_id = ?";

        $stmt = $conn->prepare($sql);
        $stmt->execute($values);

        echo json_encode([
            "success" => true,
            "message" => "Profile updated successfully"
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
            "message" => "Student ID may already be in use"
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            "success" => false,
            "message" => "Profile operation failed"
        ]);
    }
}