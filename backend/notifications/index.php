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

    // GET: Retrieve notifications
    if ($method === "GET") {

        $stmt = $conn->prepare("
            SELECT
                notification_id,
                notification_type,
                message,
                is_read,
                created_at,
                UNIX_TIMESTAMP(created_at) AS created_ts
            FROM Notifications
            WHERE user_id = ?
            ORDER BY created_at DESC, notification_id DESC
        ");

        $stmt->execute([$user_id]);

        $notifications = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            "success" => true,
            "notifications" => $notifications
        ]);

        exit;
    }

    // POST: Mark notifications as read
    if ($method === "POST") {

        $data = json_decode(file_get_contents("php://input"), true);

        if (!is_array($data) || empty($data["action"])) {
            throw new InvalidArgumentException("Action is required");
        }

        if ($data["action"] === "mark_read") {

            if (empty($data["notification_id"])) {
                throw new InvalidArgumentException(
                    "Notification ID is required"
                );
            }

            $stmt = $conn->prepare("
                UPDATE Notifications
                SET is_read = TRUE
                WHERE notification_id = ?
                AND user_id = ?
            ");

            $stmt->execute([
                $data["notification_id"],
                $user_id
            ]);

            echo json_encode([
                "success" => true,
                "message" => "Notification marked as read"
            ]);

            exit;
        }

        if ($data["action"] === "mark_all_read") {

            $stmt = $conn->prepare("
                UPDATE Notifications
                SET is_read = TRUE
                WHERE user_id = ?
            ");

            $stmt->execute([$user_id]);

            echo json_encode([
                "success" => true,
                "message" => "All notifications marked as read"
            ]);

            exit;
        }

        throw new InvalidArgumentException("Invalid action");
    }

    // DELETE: Delete a notification
    if ($method === "DELETE") {

        $data = json_decode(file_get_contents("php://input"), true);

        if (empty($data["notification_id"])) {
            throw new InvalidArgumentException(
                "Notification ID is required"
            );
        }

        $stmt = $conn->prepare("
            DELETE FROM Notifications
            WHERE notification_id = ?
            AND user_id = ?
        ");

        $stmt->execute([
            $data["notification_id"],
            $user_id
        ]);

        if ($stmt->rowCount() === 0) {
            http_response_code(404);
            echo json_encode([
                "success" => false,
                "message" => "Notification not found"
            ]);
            exit;
        }

        echo json_encode([
            "success" => true,
            "message" => "Notification deleted"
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
        "message" => "Notification operation failed"
    ]);
}