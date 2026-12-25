<?php

require_once __DIR__ . "/../config/cors.php";

session_start();

header("Content-Type: application/json");

require_once __DIR__ . "/../config/database.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "POST method required"
    ]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

if (
    !$data ||
    empty($data["email"]) ||
    empty($data["password"])
) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Email and password are required"
    ]);
    exit;
}

try {

    $database = new Database();
    $conn = $database->connect();

    $stmt = $conn->prepare("
        SELECT
            u.user_id,
            u.student_id,
            u.full_name,
            u.email,
            u.password_hash,
            u.semester,
            u.role,
            u.account_status,
            u.availability,
            u.bio,
            u.github_link,
            u.profile_picture,
            d.department_name AS department
        FROM Users u
        JOIN Departments d
            ON u.department_id = d.department_id
        WHERE u.email = ?
        LIMIT 1
    ");

    $stmt->execute([trim($data["email"])]);

    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user || !password_verify($data["password"], $user["password_hash"])) {
        http_response_code(401);
        echo json_encode([
            "success" => false,
            "message" => "Invalid email or password"
        ]);
        exit;
    }

    if ($user["account_status"] !== "Active") {
        http_response_code(403);
        echo json_encode([
            "success" => false,
            "message" => "Your account is inactive"
        ]);
        exit;
    }

    session_regenerate_id(true);

    $_SESSION["user_id"] = $user["user_id"];
    $_SESSION["role"] = $user["role"];

    unset($user["password_hash"]);
    unset($user["account_status"]);

    echo json_encode([
        "success" => true,
        "message" => "Login successful",
        "user" => $user
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Login failed"
    ]);
}