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

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "POST method required"
    ]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data) || empty($data["action"])) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Action is required"
    ]);
    exit;
}

$database = new Database();
$conn = $database->connect();
requireActiveUser($conn);

$user_id = $_SESSION["user_id"];
$action = $data["action"];

try {

    // SEND CONNECTION REQUEST
    if ($action === "send") {

        if ($_SESSION["role"] !== "Student") {
            throw new InvalidArgumentException("Only students can send connection requests");
        }

        $receiver_id = $data["receiver_id"] ?? null;
        $note = trim($data["note"] ?? "");

        if (!$receiver_id || !filter_var($receiver_id, FILTER_VALIDATE_INT)) {
            throw new InvalidArgumentException("Valid receiver ID is required");
        }

        if ($receiver_id == $user_id) {
            throw new InvalidArgumentException("You cannot connect with yourself");
        }

        if (strlen($note) > 500) {
            throw new InvalidArgumentException("Note cannot exceed 500 characters");
        }

        // Check receiver
        $stmt = $conn->prepare("
            SELECT user_id
            FROM Users
            WHERE user_id = ?
            AND role = 'Student'
            AND account_status = 'Active'
        ");

        $stmt->execute([$receiver_id]);

        if (!$stmt->fetch()) {
            throw new InvalidArgumentException("Student not found or inactive");
        }

        // Check existing request or connection in either direction
        $stmt = $conn->prepare("
            SELECT request_id, status
            FROM Connection_Requests
            WHERE (
                sender_id = ? AND receiver_id = ?
            ) OR (
                sender_id = ? AND receiver_id = ?
            )
            ORDER BY request_id DESC
            LIMIT 1
        ");

        $stmt->execute([
            $user_id,
            $receiver_id,
            $receiver_id,
            $user_id
        ]);

        $existing = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($existing) {
            if ($existing["status"] === "Accepted") {
                throw new InvalidArgumentException("You are already connected");
            }

            if ($existing["status"] === "Pending") {
                throw new InvalidArgumentException("A pending request already exists between you");
            }
        }

        $stmt = $conn->prepare("
            INSERT INTO Connection_Requests
            (sender_id, receiver_id, note)
            VALUES (?, ?, ?)
        ");

        $stmt->execute([$user_id, $receiver_id, $note]);

        // Notify receiver
        $stmt = $conn->prepare("
            INSERT INTO Notifications
            (user_id, notification_type, message)
            VALUES (?, 'Connection Request', ?)
        ");

        $stmt->execute([
            $receiver_id,
            "You received a new connection request."
        ]);

        echo json_encode([
            "success" => true,
            "message" => "Connection request sent successfully"
        ]);

        exit;
    }

    // ACCEPT OR REJECT REQUEST
    if ($action === "accept" || $action === "reject") {

        $request_id = $data["request_id"] ?? null;

        if (!$request_id || !filter_var($request_id, FILTER_VALIDATE_INT)) {
            throw new InvalidArgumentException("Valid request ID is required");
        }

        $new_status = $action === "accept" ? "Accepted" : "Rejected";

        $stmt = $conn->prepare("
            SELECT sender_id, receiver_id, status
            FROM Connection_Requests
            WHERE request_id = ?
            AND receiver_id = ?
        ");

        $stmt->execute([$request_id, $user_id]);

        $request = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$request || $request["status"] !== "Pending") {
            throw new InvalidArgumentException("Pending request not found");
        }

        if ($action === "accept") {
            $stmt = $conn->prepare(
                "SELECT user_id FROM Users WHERE user_id = ? AND account_status = 'Active'"
            );
            $stmt->execute([$request["sender_id"]]);

            if (!$stmt->fetch()) {
                throw new InvalidArgumentException("This student's account is no longer active");
            }
        }

        $stmt = $conn->prepare("
            UPDATE Connection_Requests
            SET status = ?
            WHERE request_id = ?
        ");

        $stmt->execute([$new_status, $request_id]);

        // Notify sender only when accepted
        if ($action === "accept") {

            $stmt = $conn->prepare("
                INSERT INTO Notifications
                (user_id, notification_type, message)
                VALUES (?, 'Accepted Request', ?)
            ");

            $stmt->execute([
                $request["sender_id"],
                "Your connection request was accepted."
            ]);
        }

        echo json_encode([
            "success" => true,
            "message" => "Connection request " . strtolower($new_status)
        ]);

        exit;
    }

    // CANCEL SENT REQUEST
    if ($action === "cancel") {

        $request_id = $data["request_id"] ?? null;

        if (!$request_id || !filter_var($request_id, FILTER_VALIDATE_INT)) {
            throw new InvalidArgumentException("Valid request ID is required");
        }

        $stmt = $conn->prepare("
            UPDATE Connection_Requests
            SET status = 'Cancelled'
            WHERE request_id = ?
            AND sender_id = ?
            AND status = 'Pending'
        ");

        $stmt->execute([$request_id, $user_id]);

        if ($stmt->rowCount() === 0) {
            throw new InvalidArgumentException("Pending sent request not found");
        }

        echo json_encode([
            "success" => true,
            "message" => "Connection request cancelled"
        ]);

        exit;
    }

    throw new InvalidArgumentException("Invalid action");

} catch (InvalidArgumentException $e) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Connection request operation failed"
    ]);
}