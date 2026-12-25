<?php

// Checks the signed-in account against the database on every request, so that
// deactivating a user also ends a session that is already open.
function requireActiveUser(PDO $conn): array
{
    $stmt = $conn->prepare("SELECT role, account_status FROM Users WHERE user_id = ?");
    $stmt->execute([$_SESSION["user_id"]]);
    $account = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$account || $account["account_status"] !== "Active") {
        $_SESSION = [];
        session_destroy();
        http_response_code(401);
        echo json_encode([
            "success" => false,
            "message" => "Your account is inactive"
        ]);
        exit;
    }

    $_SESSION["role"] = $account["role"];

    return $account;
}
