<?php
/**
 * api/send_quote.php
 * Handles quotation requests:
 *  1. Saves to quote_requests DB table
 *  2. Sends notification email
 */

require_once 'config.php';
require_once 'SmtpMailer.php';
set_cors_headers('POST, OPTIONS');

// Get JSON payload
$input = file_get_contents('php://input');
$data  = json_decode($input, true);

if (!$data) {
    echo json_encode(['success' => false, 'error' => 'Invalid request data']);
    exit;
}

$name        = trim($data['name']        ?? 'N/A');
$company     = trim($data['company']     ?? 'N/A');
$email       = trim($data['email']       ?? 'N/A');
$phone       = trim($data['phone']       ?? 'N/A');
$countryCode = trim($data['countryCode'] ?? '');
$message     = trim($data['message']     ?? '');
$items       = $data['items']            ?? [];

// ── 1. Save to database ───────────────────────────────────────────────────────
$savedIds = [];
$dbError  = null;
try {
    $pdo = get_pdo();

    // Ensure table exists (safe CREATE IF NOT EXISTS)
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `quote_requests` (
            `id`           INT UNSIGNED  NOT NULL AUTO_INCREMENT,
            `product_id`   VARCHAR(100)  DEFAULT NULL,
            `product_name` VARCHAR(255)  DEFAULT NULL,
            `name`         VARCHAR(255)  NOT NULL,
            `email`        VARCHAR(255)  NOT NULL,
            `phone`        VARCHAR(50)   DEFAULT NULL,
            `company`      VARCHAR(255)  DEFAULT NULL,
            `message`      TEXT          DEFAULT NULL,
            `status`       ENUM('new','in_progress','completed','archived') NOT NULL DEFAULT 'new',
            `created_at`   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updated_at`   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");

    $stmt = $pdo->prepare("
        INSERT INTO `quote_requests`
            (`product_id`, `product_name`, `name`, `email`, `phone`, `company`, `message`, `status`)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'new')
    ");

    if (empty($items)) {
        // No product items — save a single general enquiry row
        $stmt->execute([null, null, $name, $email, $phone, $company, $message]);
        $savedIds[] = $pdo->lastInsertId();
    } else {
        foreach ($items as $item) {
            $productId   = $item['id']       ?? null;
            $productName = $item['name']     ?? 'Unknown Product';
            $qty         = intval($item['quantity'] ?? 1);
            $rowMsg      = $message . ($qty > 1 ? "\n[Quantity: $qty]" : '');
            $stmt->execute([$productId, $productName, $name, $email, $phone, $company, $rowMsg]);
            $savedIds[] = $pdo->lastInsertId();
        }
    }
} catch (Throwable $e) {
    $dbError = $e->getMessage();
    // Don't stop — still attempt to send email
}

// ── 2. Build email body ───────────────────────────────────────────────────────
$itemsHtml = '';
$itemsText = '';
foreach ($items as $item) {
    $itemsHtml .= "<li><b>{$item['name']}</b> (Qty: {$item['quantity']})</li>";
    $itemsText .= "- {$item['name']} (Qty: {$item['quantity']})\n";
}

$fullPhone = $countryCode ? "$countryCode $phone" : $phone;
$subject   = "New Quotation Request - $company ($name)";

$body = "
<h2>New Quotation Request</h2>
<p><b>From:</b> $name</p>
<p><b>Company:</b> $company</p>
<p><b>Email:</b> $email</p>
<p><b>Phone:</b> $fullPhone</p>

<h3>Requested Products:</h3>
<ul>$itemsHtml</ul>

<h3>Message:</h3>
<p>" . nl2br(htmlspecialchars($message)) . "</p>
";

// ── 3. Send email ─────────────────────────────────────────────────────────────
$to           = ADMIN_EMAIL;
$sent         = false;
$errorDetails = '';

// 3a. Try Google OAuth2
if (defined('GOOGLE_REFRESH_TOKEN') && !empty(GOOGLE_REFRESH_TOKEN)) {
    $ch = curl_init('https://oauth2.googleapis.com/token');
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, [
        'refresh_token' => GOOGLE_REFRESH_TOKEN,
        'client_id'     => GOOGLE_CLIENT_ID,
        'client_secret' => GOOGLE_CLIENT_SECRET,
        'grant_type'    => 'refresh_token',
    ]);
    $response  = curl_exec($ch);
    $tokenData = json_decode($response, true);
    curl_close($ch);

    if (isset($tokenData['access_token'])) {
        $mailer = new SmtpMailer(SMTP_HOST, SMTP_PORT, SMTP_USER, '');
        if ($mailer->sendWithOAuth2($to, $subject, $body, SMTP_FROM_NAME, $tokenData['access_token'])) {
            $sent = true;
        } else {
            $errorDetails = "OAuth2 SMTP Error: " . implode(" | ", $mailer->getDebug());
        }
    } else {
        $errorDetails = "OAuth2 Token Error: " . ($tokenData['error_description'] ?? 'Unknown error');
    }
}

// 3b. Try standard SMTP (App Password)
if (!$sent && defined('SMTP_PASS') && !empty(SMTP_PASS)) {
    $mailer = new SmtpMailer(SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS);
    if ($mailer->send($to, $subject, $body, SMTP_FROM_NAME)) {
        $sent = true;
    } else {
        $errorDetails .= " | SMTP Error: " . implode(" | ", $mailer->getDebug());
    }
}

// 3c. Fallback to mail()
if (!$sent) {
    $headers  = "MIME-Version: 1.0\r\n";
    $headers .= "Content-type:text/html;charset=UTF-8\r\n";
    $headers .= "From: " . SMTP_FROM_NAME . " <" . SMTP_FROM_EMAIL . ">\r\n";
    $headers .= "Reply-To: $email\r\n";
    if (@mail($to, $subject, $body, $headers)) {
        $sent = true;
    }
}

// ── 4. Respond ────────────────────────────────────────────────────────────────
$dbSaved = !empty($savedIds);

if ($dbSaved) {
    // DB save succeeded — always return success regardless of email status
    echo json_encode([
        'success'    => true,
        'message'    => $sent
            ? 'Quotation request sent and saved successfully.'
            : 'Quotation saved to database. Email notification may be delayed.',
        'saved_ids'  => $savedIds,
        'email_sent' => $sent,
    ]);
} elseif ($sent) {
    // Email sent but DB failed
    echo json_encode([
        'success'    => true,
        'message'    => 'Quotation request sent. (DB error: ' . $dbError . ')',
        'email_sent' => true,
    ]);
} else {
    // Both failed — try localhost file fallback
    $host    = $_SERVER['HTTP_HOST'] ?? '';
    $isLocal = in_array($host, ['localhost', '127.0.0.1', '127.0.0.1:8000', 'localhost:3000']);
    if ($isLocal) {
        $mailDir  = __DIR__ . '/mails';
        if (!is_dir($mailDir)) mkdir($mailDir, 0777, true);
        $filename = $mailDir . '/quote_' . time() . '.html';
        file_put_contents($filename, $body);
        echo json_encode([
            'success' => true,
            'message' => 'LOCAL MODE: Saved to file. DB error: ' . $dbError,
            'debug'   => 'Email saved to: ' . basename($filename),
        ]);
    } else {
        error_log("Quote submission failed. DB: $dbError | Email: $errorDetails");
        echo json_encode([
            'success' => false,
            'error'   => 'Server failed to process request.',
            'debug'   => $errorDetails,
        ]);
    }
}
