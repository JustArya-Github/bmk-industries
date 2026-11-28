<?php
require_once __DIR__ . '/config.php';

echo "=== BMK Industries - Database Diagnostic ===\n\n";

try {
    $pdo = get_pdo();
    echo "✅ Connected to MySQL: " . DB_NAME . "\n\n";

    // Check tables exist
    $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
    echo "Tables found: " . implode(', ', $tables) . "\n\n";

    // Check custom_categories structure
    if (in_array('custom_categories', $tables)) {
        $cols = $pdo->query("DESCRIBE custom_categories")->fetchAll();
        echo "custom_categories columns:\n";
        foreach ($cols as $c) {
            echo "  - {$c['Field']} ({$c['Type']}) key={$c['Key']} null={$c['Null']}\n";
        }
        $count = $pdo->query("SELECT COUNT(*) FROM custom_categories")->fetchColumn();
        echo "  Row count: $count\n\n";
    } else {
        echo "❌ custom_categories table DOES NOT EXIST\n\n";
    }

    // Check custom_domains structure
    if (in_array('custom_domains', $tables)) {
        $cols = $pdo->query("DESCRIBE custom_domains")->fetchAll();
        echo "custom_domains columns:\n";
        foreach ($cols as $c) {
            echo "  - {$c['Field']} ({$c['Type']}) key={$c['Key']} null={$c['Null']}\n";
        }
        $count = $pdo->query("SELECT COUNT(*) FROM custom_domains")->fetchColumn();
        echo "  Row count: $count\n\n";
    } else {
        echo "❌ custom_domains table DOES NOT EXIST\n\n";
    }

    // Check products
    if (in_array('products', $tables)) {
        $count = $pdo->query("SELECT COUNT(*) FROM products")->fetchColumn();
        echo "products: $count rows\n\n";
    }

    // Check uploaded_images
    if (in_array('uploaded_images', $tables)) {
        $count = $pdo->query("SELECT COUNT(*) FROM uploaded_images")->fetchColumn();
        echo "uploaded_images: $count rows\n\n";
    }

    // Check admin token
    echo "Admin API Token: " . ADMIN_API_TOKEN . "\n\n";

    echo "=== SMTP Test ===\n";
    echo "Host: " . SMTP_HOST . ":" . SMTP_PORT . "\n";
    echo "User: " . SMTP_USER . "\n";
    if (empty(SMTP_PASS)) {
        echo "❌ SMTP_PASS IS EMPTY! Go to api/config.php and add your Google App Password.\n";
    } else {
        echo "✅ SMTP_PASS is set.\n";
        if (isset($_GET['testmail'])) {
            require_once 'SmtpMailer.php';
            echo "Sending test email to " . ADMIN_EMAIL . "...\n";
            $mailer = new SmtpMailer(SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS);
            if ($mailer->send(ADMIN_EMAIL, "SMTP Test", "<h1>Success!</h1><p>Your SMTP is working.</p>", "BMK Test")) {
                echo "✅ TEST EMAIL SENT SUCCESSFULLY!\n";
            } else {
                echo "❌ TEST EMAIL FAILED:\n";
                foreach ($mailer->getDebug() as $log) echo "  $log\n";
            }
        } else {
            echo "Tip: Visit /api/diag.php?testmail=1 to run a real mail test.\n";
        }
    }

} catch (Exception $e) {

    echo "❌ DB Error: " . $e->getMessage() . "\n";
}
