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

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "GET method required"
    ]);
    exit;
}

try {

    $database = new Database();
    $conn = $database->connect();
    requireActiveUser($conn);

    $user_id = $_SESSION["user_id"];

    // Incoming pending requests
    $stmt = $conn->prepare("
        SELECT
            cr.request_id,
            cr.sender_id AS user_id,
            u.full_name,
            u.profile_picture,
            d.department_name,
            cr.note,
            cr.created_at
        FROM Connection_Requests cr
        JOIN Users u ON cr.sender_id = u.user_id
        JOIN Departments d ON u.department_id = d.department_id
        WHERE cr.receiver_id = ?
        AND u.account_status = 'Active'
        AND u.role = 'Student'
        AND cr.status = 'Pending'
        ORDER BY cr.created_at DESC
    ");

    $stmt->execute([$user_id]);
    $incoming = $stmt->fetchAll(PDO::FETCH_ASSOC);


    // Outgoing pending requests
    $stmt = $conn->prepare("
        SELECT
            cr.request_id,
            cr.receiver_id AS user_id,
            u.full_name,
            u.profile_picture,
            d.department_name,
            cr.note,
            cr.created_at
        FROM Connection_Requests cr
        JOIN Users u ON cr.receiver_id = u.user_id
        JOIN Departments d ON u.department_id = d.department_id
        WHERE cr.sender_id = ?
        AND u.account_status = 'Active'
        AND u.role = 'Student'
        AND cr.status = 'Pending'
        ORDER BY cr.created_at DESC
    ");

    $stmt->execute([$user_id]);
    $outgoing = $stmt->fetchAll(PDO::FETCH_ASSOC);


    // Accepted connections
    $stmt = $conn->prepare("
        SELECT
            cr.request_id,
            u.user_id,
            u.full_name,
            u.profile_picture,
            d.department_name,
            u.semester,
            u.availability
        FROM Connection_Requests cr
        JOIN Users u
            ON u.user_id = CASE
                WHEN cr.sender_id = ? THEN cr.receiver_id
                ELSE cr.sender_id
            END
        JOIN Departments d ON u.department_id = d.department_id
        WHERE (
            cr.sender_id = ? OR cr.receiver_id = ?
        )
        AND cr.status = 'Accepted'
        AND u.account_status = 'Active'
        AND u.role = 'Student'
        ORDER BY u.full_name
    ");

    $stmt->execute([$user_id, $user_id, $user_id]);
    $connections = $stmt->fetchAll(PDO::FETCH_ASSOC);


    echo json_encode([
        "success" => true,
        "incoming_requests" => $incoming,
        "outgoing_requests" => $outgoing,
        "connections" => $connections
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve connections"
    ]);
}