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

$database = new Database();
$conn = $database->connect();
requireActiveUser($conn);

$user_id = $_SESSION["user_id"];
$method = $_SERVER["REQUEST_METHOD"];

try {

    // GET: View conversations or messages
    if ($method === "GET") {

        $other_user_id = $_GET["user_id"] ?? null;

        // Retrieve messages with a specific student
        if ($other_user_id !== null) {

            if (!filter_var($other_user_id, FILTER_VALIDATE_INT) ||
                (int)$other_user_id === (int)$user_id) {
                throw new InvalidArgumentException("Invalid student ID");
            }

            // Verify accepted connection
            $stmt = $conn->prepare("
    SELECT request_id
    FROM Connection_Requests
    WHERE (
        (sender_id = ? AND receiver_id = ?)
        OR
        (sender_id = ? AND receiver_id = ?)
    )
    AND status = 'Accepted'
    AND EXISTS (
        SELECT 1 FROM Users
        WHERE user_id = ? AND account_status = 'Active'
    )
    LIMIT 1
");

            $stmt->execute([
                $user_id,
                $other_user_id,
                $other_user_id,
                $user_id,
                $other_user_id
            ]);

            if (!$stmt->fetch()) {
                throw new InvalidArgumentException(
                    "You can only message accepted connections"
                );
            }

            // Mark received messages as read
            $stmt = $conn->prepare("
                UPDATE Messages
                SET is_read = TRUE
                WHERE sender_id = ?
                AND receiver_id = ?
            ");

            $stmt->execute([$other_user_id, $user_id]);

            // Retrieve conversation
            $stmt = $conn->prepare("
                SELECT
                    message_id,
                    sender_id,
                    receiver_id,
                    message_text,
                    sent_at,
                    UNIX_TIMESTAMP(sent_at) AS sent_ts,
                    is_read
                FROM Messages
                WHERE (
                    sender_id = ? AND receiver_id = ?
                ) OR (
                    sender_id = ? AND receiver_id = ?
                )
                ORDER BY sent_at ASC, message_id ASC
            ");

            $stmt->execute([
                $user_id,
                $other_user_id,
                $other_user_id,
                $user_id
            ]);

            echo json_encode([
                "success" => true,
                "messages" => $stmt->fetchAll(PDO::FETCH_ASSOC)
            ]);

            exit;
        }

        // Retrieve accepted connections
        $stmt = $conn->prepare("
            SELECT
                u.user_id,
                u.full_name,
                u.profile_picture,
                lm.message_text AS last_message,
                lm.sender_id AS last_sender_id,
                UNIX_TIMESTAMP(lm.sent_at) AS last_sent_at,
                (
                    SELECT COUNT(*)
                    FROM Messages um
                    WHERE um.sender_id = u.user_id
                    AND um.receiver_id = ?
                    AND um.is_read = FALSE
                ) AS unread_count
            FROM Connection_Requests cr
            JOIN Users u
                ON u.user_id = CASE
                    WHEN cr.sender_id = ? THEN cr.receiver_id
                    ELSE cr.sender_id
                END
            LEFT JOIN Messages lm
                ON lm.message_id = (
                    SELECT m.message_id
                    FROM Messages m
                    WHERE (
                        m.sender_id = ? AND m.receiver_id = u.user_id
                    ) OR (
                        m.sender_id = u.user_id AND m.receiver_id = ?
                    )
                    ORDER BY m.sent_at DESC, m.message_id DESC
                    LIMIT 1
                )
            WHERE (
                cr.sender_id = ? OR cr.receiver_id = ?
            )
            AND cr.status = 'Accepted'
            AND u.account_status = 'Active'
            ORDER BY u.full_name
        ");

        $stmt->execute(array_fill(0, 6, $user_id));

        echo json_encode([
            "success" => true,
            "conversations" => $stmt->fetchAll(PDO::FETCH_ASSOC)
        ]);

        exit;
    }


    // POST: Send a message
    if ($method === "POST") {

        $data = json_decode(file_get_contents("php://input"), true);

        if (
            !is_array($data) ||
            empty($data["receiver_id"]) ||
            !isset($data["message_text"]) ||
            !is_string($data["message_text"])
        ) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "Receiver ID and message are required"
            ]);
            exit;
        }

        $receiver_id = $data["receiver_id"];
        $message_text = trim($data["message_text"]);

        if (!filter_var($receiver_id, FILTER_VALIDATE_INT) ||
            (int)$receiver_id === (int)$user_id) {
            throw new InvalidArgumentException("Invalid receiver ID");
        }

        if ($message_text === "") {
            throw new InvalidArgumentException("Message cannot be empty");
        }

        // The TEXT column holds at most 65535 bytes
        if (strlen($message_text) > 65535) {
            throw new InvalidArgumentException("Message is too long");
        }

        // Check accepted connection
        $stmt = $conn->prepare("
            SELECT request_id
            FROM Connection_Requests
            WHERE (
                (sender_id = ? AND receiver_id = ?)
                OR
                (sender_id = ? AND receiver_id = ?)
            )
            AND status = 'Accepted'
            AND EXISTS (
                SELECT 1 FROM Users
                WHERE user_id = ? AND account_status = 'Active'
            )
            LIMIT 1
        ");

        $stmt->execute([
            $user_id,
            $receiver_id,
            $receiver_id,
            $user_id,
            $receiver_id
        ]);

        if (!$stmt->fetch()) {
            throw new InvalidArgumentException(
                "You can only message accepted connections"
            );
        }

        // Insert message
        $stmt = $conn->prepare("
            INSERT INTO Messages
            (sender_id, receiver_id, message_text)
            VALUES (?, ?, ?)
        ");

        $stmt->execute([
            $user_id,
            $receiver_id,
            $message_text
        ]);

        // Create notification
        $stmt = $conn->prepare("
            INSERT INTO Notifications
            (user_id, notification_type, message)
            VALUES (?, 'New Message', ?)
        ");

        $stmt->execute([
            $receiver_id,
            "You received a new message."
        ]);

        http_response_code(201);

        echo json_encode([
            "success" => true,
            "message" => "Message sent successfully"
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

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Messaging operation failed"
    ]);
}