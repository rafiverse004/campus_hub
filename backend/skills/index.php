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

    // GET: View available skills and personal skill listings
    if ($method === "GET") {

        $stmt = $conn->query("
            SELECT skill_id, skill_name
            FROM Skills
            ORDER BY skill_name
        ");

        $available_skills = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $stmt = $conn->prepare("
            SELECT
                ss.student_skill_id,
                ss.skill_id,
                s.skill_name,
                ss.skill_type,
                ss.proficiency
            FROM Student_Skills ss
            JOIN Skills s ON ss.skill_id = s.skill_id
            WHERE ss.user_id = ?
            ORDER BY s.skill_name
        ");

        $stmt->execute([$user_id]);

        $my_skills = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            "success" => true,
            "available_skills" => $available_skills,
            "my_skills" => $my_skills
        ]);

        exit;
    }

    // POST: Add a skill
    if ($method === "POST") {

        $data = json_decode(file_get_contents("php://input"), true);

        if (
            !isset($data["skill_id"]) ||
            !isset($data["skill_type"]) ||
            !isset($data["proficiency"])
        ) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "All skill fields are required"
            ]);
            exit;
        }

        if (!in_array($data["skill_type"], ["Can Teach", "Want to Learn"], true)) {
            throw new InvalidArgumentException("Invalid skill type");
        }

        if (!in_array($data["proficiency"], ["Beginner", "Intermediate", "Advanced"], true)) {
            throw new InvalidArgumentException("Invalid proficiency level");
        }

        $stmt = $conn->prepare("
            INSERT INTO Student_Skills
            (user_id, skill_id, skill_type, proficiency)
            VALUES (?, ?, ?, ?)
        ");

        $stmt->execute([
            $user_id,
            $data["skill_id"],
            $data["skill_type"],
            $data["proficiency"]
        ]);

        http_response_code(201);

        echo json_encode([
            "success" => true,
            "message" => "Skill added successfully"
        ]);

        exit;
    }
    // PUT: Update skill proficiency
if ($method === "PUT") {

    $data = json_decode(file_get_contents("php://input"), true);

    if (
        !isset($data["student_skill_id"]) ||
        !isset($data["proficiency"])
    ) {
        http_response_code(400);
        echo json_encode([
            "success" => false,
            "message" => "Skill ID and proficiency are required"
        ]);
        exit;
    }

    if (!in_array($data["proficiency"], ["Beginner", "Intermediate", "Advanced"], true)) {
        throw new InvalidArgumentException("Invalid proficiency level");
    }

    $stmt = $conn->prepare("
        UPDATE Student_Skills
        SET proficiency = ?
        WHERE student_skill_id = ?
        AND user_id = ?
    ");

    $stmt->execute([
        $data["proficiency"],
        $data["student_skill_id"],
        $user_id
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Proficiency updated successfully"
    ]);

    exit;
}

    // DELETE: Remove own skill listing
    if ($method === "DELETE") {

        $data = json_decode(file_get_contents("php://input"), true);

        if (!isset($data["student_skill_id"])) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "Student skill ID is required"
            ]);
            exit;
        }

        $stmt = $conn->prepare("
            DELETE FROM Student_Skills
            WHERE student_skill_id = ?
            AND user_id = ?
        ");

        $stmt->execute([
            $data["student_skill_id"],
            $user_id
        ]);

        if ($stmt->rowCount() === 0) {
            http_response_code(404);
            echo json_encode([
                "success" => false,
                "message" => "Skill listing not found"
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
            "message" => "This skill is already listed under this category"
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            "success" => false,
            "message" => "Skill operation failed"
        ]);
    }
}