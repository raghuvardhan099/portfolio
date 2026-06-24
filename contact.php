<?php
// Set response headers to JSON
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Only allow POST requests
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method Not Allowed"]);
    exit;
}

// Get the raw POST data (supporting both raw JSON and url-encoded form values)
$rawData = file_get_contents("php://input");
$data = json_decode($rawData, true);

if (!$data) {
    // Fallback if form is submitted as standard urlencoded POST
    $data = $_POST;
}

// Extract and sanitize inputs
$name = isset($data["name"]) ? strip_tags(trim($data["name"])) : "";
$email = isset($data["email"]) ? filter_var(trim($data["email"]), FILTER_SANITIZE_EMAIL) : "";
$subjectInput = isset($data["subject"]) ? strip_tags(trim($data["subject"])) : "";
$message = isset($data["message"]) ? htmlspecialchars(trim($data["message"])) : "";

// Validate required fields
if (empty($name) || empty($email) || empty($subjectInput) || empty($message)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Please fill out all required fields."]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Please provide a valid email address."]);
    exit;
}

// Email configuration
$to = "raghuvardhanankamreddy78@gmail.com";
$email_subject = "Portfolio Contact Form: " . $subjectInput;

// Compose Plain Text Email
$email_body = "You have received a new message from your portfolio contact form.\n\n".
              "Name: $name\n".
              "Email: $email\n".
              "Subject: $subjectInput\n\n".
              "Message:\n$message\n";

// Email headers
// Note: Some hosting providers require the "From" header to use a domain name hosted on the same server
$headers = "From: contact@raghuvardhan.me\r\n"; 
$headers .= "Reply-To: $email\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "X-Mailer: PHP/" . phpversion();

// Send email
if (mail($to, $email_subject, $email_body, $headers)) {
    http_response_code(200);
    echo json_encode(["success" => true, "message" => "Your message has been sent successfully."]);
} else {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Oops! Something went wrong, and we couldn't send your message."]);
}
?>
