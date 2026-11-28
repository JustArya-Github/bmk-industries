<?php
/**
 * BMK Industries - Dynamic XML Sitemap Generator
 * Generates SEO-compliant sitemap.xml adhering to Google sitemap protocol 0.9.
 * Includes:
 * 1. Main static pages
 * 2. Product Category & Product pages
 * 3. Published Blog Posts (respecting status, published date, and robots_index = 1)
 * 4. Blog Category & Tag pages
 */

require_once __DIR__ . '/config.php';

header("Content-Type: application/xml; charset=utf-8");
header("X-Robots-Tag: noindex, follow");

// Determine base URL
$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || (isset($_SERVER['SERVER_PORT']) && $_SERVER['SERVER_PORT'] == 443)) ? "https://" : "http://";
$host = $_SERVER['HTTP_HOST'] ?? 'bmkindustries.in';
$baseUrl = rtrim($protocol . $host, '/');

// Initialize database
$pdo = get_pdo();

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">

    <!-- Primary Pages -->
    <url>
        <loc><?= htmlspecialchars($baseUrl) ?>/</loc>
        <changefreq>weekly</changefreq>
        <priority>1.0</priority>
    </url>
    <url>
        <loc><?= htmlspecialchars($baseUrl) ?>/about</loc>
        <changefreq>monthly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc><?= htmlspecialchars($baseUrl) ?>/products</loc>
        <changefreq>weekly</changefreq>
        <priority>0.9</priority>
    </url>
    <url>
        <loc><?= htmlspecialchars($baseUrl) ?>/industries</loc>
        <changefreq>monthly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc><?= htmlspecialchars($baseUrl) ?>/quality</loc>
        <changefreq>monthly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc><?= htmlspecialchars($baseUrl) ?>/contact</loc>
        <changefreq>monthly</changefreq>
        <priority>0.7</priority>
    </url>
    <url>
        <loc><?= htmlspecialchars($baseUrl) ?>/request-quote</loc>
        <changefreq>monthly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc><?= htmlspecialchars($baseUrl) ?>/blog</loc>
        <changefreq>daily</changefreq>
        <priority>0.9</priority>
    </url>

<?php
// 1. Published Blog Posts (Filter out drafts, scheduled in future, or robots_index = 0)
if ($pdo) {
    try {
        $now = date('Y-m-d H:i:s');
        $stmt = $pdo->prepare("
            SELECT slug, updated_at, created_at, published_at
            FROM blog_posts
            WHERE status = 'published'
              AND (published_at IS NULL OR published_at <= :now)
              AND robots_index = 1
            ORDER BY published_at DESC
        ");
        $stmt->execute([':now' => $now]);
        $posts = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($posts as $post) {
            $lastmod = !empty($post['updated_at']) ? date('Y-m-d', strtotime($post['updated_at'])) : date('Y-m-d', strtotime($post['created_at']));
            $url = $baseUrl . '/blog/' . urlencode($post['slug']);
            ?>
    <url>
        <loc><?= htmlspecialchars($url) ?></loc>
        <lastmod><?= $lastmod ?></lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.8</priority>
    </url>
            <?php
        }
    } catch (Exception $e) {
        // Log silently
        error_log("Sitemap blog_posts error: " . $e->getMessage());
    }

    // 2. Blog Categories
    try {
        $catStmt = $pdo->query("SELECT slug, created_at FROM blog_categories ORDER BY name ASC");
        if ($catStmt) {
            $categories = $catStmt->fetchAll(PDO::FETCH_ASSOC);
            foreach ($categories as $cat) {
                $lastmod = !empty($cat['created_at']) ? date('Y-m-d', strtotime($cat['created_at'])) : date('Y-m-d');
                $url = $baseUrl . '/blog/category/' . urlencode($cat['slug']);
                ?>
    <url>
        <loc><?= htmlspecialchars($url) ?></loc>
        <lastmod><?= $lastmod ?></lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.6</priority>
    </url>
                <?php
            }
        }
    } catch (Exception $e) {
        error_log("Sitemap blog_categories error: " . $e->getMessage());
    }

    // 3. Blog Tags
    try {
        $tagStmt = $pdo->query("SELECT slug, created_at FROM blog_tags ORDER BY name ASC");
        if ($tagStmt) {
            $tags = $tagStmt->fetchAll(PDO::FETCH_ASSOC);
            foreach ($tags as $tag) {
                $lastmod = !empty($tag['created_at']) ? date('Y-m-d', strtotime($tag['created_at'])) : date('Y-m-d');
                $url = $baseUrl . '/blog/tag/' . urlencode($tag['slug']);
                ?>
    <url>
        <loc><?= htmlspecialchars($url) ?></loc>
        <lastmod><?= $lastmod ?></lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.5</priority>
    </url>
                <?php
            }
        }
    } catch (Exception $e) {
        error_log("Sitemap blog_tags error: " . $e->getMessage());
    }

    // 4. Products (if products table exists)
    try {
        $prodStmt = $pdo->query("SELECT id, updated_at FROM products WHERE is_active = 1");
        if ($prodStmt) {
            $products = $prodStmt->fetchAll(PDO::FETCH_ASSOC);
            foreach ($products as $prod) {
                $lastmod = !empty($prod['updated_at']) ? date('Y-m-d', strtotime($prod['updated_at'])) : date('Y-m-d');
                $url = $baseUrl . '/products/' . urlencode($prod['id']);
                ?>
    <url>
        <loc><?= htmlspecialchars($url) ?></loc>
        <lastmod><?= $lastmod ?></lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.7</priority>
    </url>
                <?php
            }
        }
    } catch (Exception $e) {
        // Table may not have is_active or may be different
        try {
            $prodStmt = $pdo->query("SELECT id FROM products");
            if ($prodStmt) {
                $products = $prodStmt->fetchAll(PDO::FETCH_ASSOC);
                foreach ($products as $prod) {
                    $url = $baseUrl . '/products/' . urlencode($prod['id']);
                    ?>
    <url>
        <loc><?= htmlspecialchars($url) ?></loc>
        <changefreq>monthly</changefreq>
        <priority>0.7</priority>
    </url>
                    <?php
                }
            }
        } catch (Exception $e2) {
            // ignore
        }
    }
}
?>
</urlset>
