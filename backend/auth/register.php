<?php

require_once __DIR__ . "/../config/cors.php";

header("Content-Type: application/json");

require_once __DIR__ . "/../config/database.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "POST method required"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid JSON data"]);
    exit;
}

// Required fields
$required = [
    "full_name",
    "student_id",
    "email",
    "password",
    "department_id",
    "semester"
];

foreach ($required as $field) {
    if (!isset($data[$field]) || trim((string)$data[$field]) === "") {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Missing required field: $field"
        ]);
        exit;
    }
}

// Validate student ID
if (!preg_match('/^[0-9]{9}$/', $data["student_id"])) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Student ID must contain exactly 9 digits"]);
    exit;
}

// Validate email
if (!filter_var($data["email"], FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid email address"]);
    exit;
}

// Validate password
if (strlen($data["password"]) < 8) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Password must be at least 8 characters"]);
    exit;
}

// Validate semester
$semester = filter_var($data["semester"], FILTER_VALIDATE_INT);

if ($semester === false || $semester < 1 || $semester > 12) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Semester must be between 1 and 12"]);
    exit;
}

try {

    $database = new Database();
    $conn = $database->connect();

    // Check department
    $stmt = $conn->prepare(
        "SELECT department_id FROM Departments WHERE department_id = ?"
    );

    $stmt->execute([$data["department_id"]]);

    if (!$stmt->fetch()) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Invalid department"]);
        exit;
    }

    // Hash password
    $password_hash = password_hash($data["password"], PASSWORD_DEFAULT);

    // Insert student
    $stmt = $conn->prepare("
        INSERT INTO Users
        (student_id, full_name, email, password_hash, department_id, semester)
        VALUES (?, ?, ?, ?, ?, ?)
    ");

    $stmt->execute([
        $data["student_id"],
        trim($data["full_name"]),
        trim($data["email"]),
        $password_hash,
        $data["department_id"],
        $semester
    ]);

    http_response_code(201);

    echo json_encode([
        "success" => true,
        "message" => "Registration successful"
    ]);

} catch (PDOException $e) {

    if ($e->getCode() == 23000) {
        http_response_code(409);
        echo json_encode([
            "success" => false,
            "message" => "Student ID or email already exists"
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            "success" => false,
            "message" => "Registration failed"
        ]);
    }
}