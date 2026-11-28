<?php
/**
 * BMK Industries - Products REST API
 */

require_once dirname(__DIR__) . '/config.php';

set_cors_headers('GET, POST, PUT, DELETE, OPTIONS');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    $pdo = get_pdo();
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Database connection failed: ' . $e->getMessage()], JSON_UNESCAPED_UNICODE);
    exit;
}

switch ($method) {
    case 'GET':
        try {
            $id = $_GET['id'] ?? null;
            if ($id) {
                $stmt = $pdo->prepare('SELECT * FROM `products` WHERE `id` = ?');
                $stmt->execute([$id]);
                $row = $stmt->fetch();
                if (!$row) {
                    http_response_code(404);
                    echo json_encode(['success' => false, 'error' => 'Product not found'], JSON_UNESCAPED_UNICODE);
                    exit;
                }
                echo json_encode([
                    'id'                     => $row['id'],
                    'name'                   => $row['name'],
                    'domain'                 => $row['domain'],
                    'category'               => $row['category'],
                    'description'            => $row['description'],
                    'longDescription'        => $row['long_description'] ?? '',
                    'image'                  => $row['image'] ?? '',
                    'specs'                  => json_decode($row['specs'] ?? '[]', true) ?: [],
                    'features'               => json_decode($row['features'] ?? '[]', true) ?: [],
                    'applications'           => json_decode($row['applications'] ?? '[]', true) ?: [],
                    'specTable'              => json_decode($row['spec_table'] ?? '{}', true) ?: (object)[],
                    'technicalSpecification' => $row['technical_specification'] ?? '',
                    'featured'               => (bool)$row['featured'],
                    'datasheetUrl'           => $row['datasheet_url'] ?? '',
                ], JSON_UNESCAPED_UNICODE);
            } else {
                $rows = $pdo->query('SELECT * FROM `products` ORDER BY `name`')->fetchAll();
                $products = [];
                foreach ($rows as $row) {
                    $products[] = [
                        'id'                     => $row['id'],
                        'name'                   => $row['name'],
                        'domain'                 => $row['domain'],
                        'category'               => $row['category'],
                        'description'            => $row['description'],
                        'longDescription'        => $row['long_description'] ?? '',
                        'image'                  => $row['image'] ?? '',
                        'specs'                  => json_decode($row['specs'] ?? '[]', true) ?: [],
                        'features'               => json_decode($row['features'] ?? '[]', true) ?: [],
                        'applications'           => json_decode($row['applications'] ?? '[]', true) ?: [],
                        'specTable'              => json_decode($row['spec_table'] ?? '{}', true) ?: (object)[],
                        'technicalSpecification' => $row['technical_specification'] ?? '',
                        'featured'               => (bool)$row['featured'],
                        'datasheetUrl'           => $row['datasheet_url'] ?? '',
                    ];
                }
                echo json_encode($products, JSON_UNESCAPED_UNICODE);
            }
        } catch (Throwable $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
        }
        break;

    case 'POST':
        if (!check_admin_auth()) {
            http_response_code(401);
            echo json_encode(['success' => false, 'error' => 'Unauthorized access. Please log in as admin.'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $inputRaw = file_get_contents('php://input');
        $data = json_decode($inputRaw, true);
        if (!$data || empty($data['id']) || empty($data['name'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Product ID and Name are required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            $stmt = $pdo->prepare("
                INSERT INTO `products`
                  (`id`, `name`, `domain`, `category`, `description`, `long_description`,
                   `image`, `specs`, `features`, `applications`, `spec_table`,
                   `technical_specification`, `featured`, `datasheet_url`)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $data['id'],
                $data['name'],
                $data['domain'] ?? '',
                $data['category'] ?? '',
                $data['description'] ?? '',
                $data['longDescription'] ?? null,
                $data['image'] ?? null,
                json_encode($data['specs'] ?? []),
                json_encode($data['features'] ?? []),
                json_encode($data['applications'] ?? []),
                json_encode($data['specTable'] ?? (object)[]),
                $data['technicalSpecification'] ?? null,
                isset($data['featured']) ? (int)(bool)$data['featured'] : 0,
                $data['datasheetUrl'] ?? null,
            ]);

            // Sync database state to data/products.json backup
            sync_products_to_json($pdo);

            echo json_encode([
                'success' => true,
                'message' => 'Product created successfully',
                'product' => $data
            ], JSON_UNESCAPED_UNICODE);
        } catch (Throwable $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
        }
        break;

    case 'PUT':
        if (!check_admin_auth()) {
            http_response_code(401);
            echo json_encode(['success' => false, 'error' => 'Unauthorized access. Please log in as admin.'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $inputRaw = file_get_contents('php://input');
        $data = json_decode($inputRaw, true);
        if (!$data || empty($data['id']) || empty($data['name'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Product ID and Name are required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            $stmt = $pdo->prepare("
                UPDATE `products` SET
                  `name`                    = ?,
                  `domain`                  = ?,
                  `category`                = ?,
                  `description`             = ?,
                  `long_description`        = ?,
                  `image`                   = ?,
                  `specs`                   = ?,
                  `features`                = ?,
                  `applications`            = ?,
                  `spec_table`              = ?,
                  `technical_specification` = ?,
                  `featured`                = ?,
                  `datasheet_url`           = ?,
                  `updated_at`              = CURRENT_TIMESTAMP
                WHERE `id` = ?
            ");
            $stmt->execute([
                $data['name'],
                $data['domain'] ?? '',
                $data['category'] ?? '',
                $data['description'] ?? '',
                $data['longDescription'] ?? null,
                $data['image'] ?? null,
                json_encode($data['specs'] ?? []),
                json_encode($data['features'] ?? []),
                json_encode($data['applications'] ?? []),
                json_encode($data['specTable'] ?? (object)[]),
                $data['technicalSpecification'] ?? null,
                isset($data['featured']) ? (int)(bool)$data['featured'] : 0,
                $data['datasheetUrl'] ?? null,
                $data['id']
            ]);

            // Sync database state to data/products.json backup
            sync_products_to_json($pdo);

            echo json_encode([
                'success' => true,
                'message' => 'Product updated successfully',
                'product' => $data
            ], JSON_UNESCAPED_UNICODE);
        } catch (Throwable $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
        }
        break;

    case 'DELETE':
        if (!check_admin_auth()) {
            http_response_code(401);
            echo json_encode(['success' => false, 'error' => 'Unauthorized access. Please log in as admin.'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        $id = $_GET['id'] ?? null;
        if (!$id) {
            $data = json_decode(file_get_contents('php://input'), true);
            $id = $data['id'] ?? null;
        }

        if (!$id) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Product ID is required'], JSON_UNESCAPED_UNICODE);
            exit;
        }

        try {
            $stmt = $pdo->prepare('DELETE FROM `products` WHERE `id` = ?');
            $stmt->execute([$id]);

            // Sync database state to data/products.json backup
            sync_products_to_json($pdo);

            echo json_encode([
                'success' => true,
                'message' => 'Product deleted successfully',
                'id'      => $id
            ], JSON_UNESCAPED_UNICODE);
        } catch (Throwable $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'error' => 'Method not allowed'], JSON_UNESCAPED_UNICODE);
        break;
}
