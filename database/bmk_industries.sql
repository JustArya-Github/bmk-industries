-- ============================================================
--  BMK Industries — MySQL Schema (InfinityFree / Shared Hosting)
--  Compatible with: MySQL 5.5+ / MariaDB 10.x
--
--  IMPORT INSTRUCTIONS (phpMyAdmin):
--    1. Open phpMyAdmin → select your database (already created by host)
--    2. Click Import → choose this file → click Go
--
--  REMOVED for shared hosting compatibility:
--    ✗  DROP DATABASE / CREATE DATABASE / USE  (host pre-creates DB)
--    ✗  Stored Procedures / DELIMITER          (often disabled)
--    ✗  CREATE VIEW                            (may be restricted)
--    ✗  JSON column type → replaced with LONGTEXT (MySQL 5.5 compat)
--    ✗  DEFAULT expression for expires_at     (MySQL 8+ only syntax)
--    ✗  GRANT statements                      (no root access on shared host)
-- ============================================================

-- ────────────────────────────────────────────────
--  Drop tables in reverse dependency order first
-- ────────────────────────────────────────────────
DROP TABLE IF EXISTS `uploaded_images`;
DROP TABLE IF EXISTS `quote_requests`;
DROP TABLE IF EXISTS `admin_sessions`;
DROP TABLE IF EXISTS `custom_categories`;
DROP TABLE IF EXISTS `custom_domains`;
DROP TABLE IF EXISTS `products`;

-- ============================================================
--  TABLE: products
-- ============================================================
CREATE TABLE `products` (
  `id`                      VARCHAR(100)   NOT NULL,
  `name`                    VARCHAR(500)   NOT NULL,
  `domain`                  VARCHAR(255)   NOT NULL,
  `category`                VARCHAR(255)   NOT NULL,
  `description`             TEXT           NOT NULL,
  `long_description`        LONGTEXT       DEFAULT NULL,
  `image`                   LONGTEXT       DEFAULT NULL COMMENT 'Relative URL e.g. images/products/abc.webp',
  `specs`                   LONGTEXT       DEFAULT NULL COMMENT 'JSON array of spec strings',
  `features`                LONGTEXT       DEFAULT NULL COMMENT 'JSON array of feature strings',
  `applications`            LONGTEXT       DEFAULT NULL COMMENT 'JSON array of application strings',
  `spec_table`              LONGTEXT       DEFAULT NULL COMMENT 'JSON key-value object',
  `technical_specification` LONGTEXT       DEFAULT NULL,
  `featured`                TINYINT(1)     NOT NULL DEFAULT 0,
  `datasheet_url`           VARCHAR(1000)  DEFAULT NULL,
  `created_at`              TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`              TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  INDEX `idx_domain`   (`domain`(100)),
  INDEX `idx_category` (`category`(100)),
  INDEX `idx_featured` (`featured`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  TABLE: custom_domains (Parent Categories)
-- ============================================================
CREATE TABLE `custom_domains` (
  `id`         INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `name`       VARCHAR(255)  NOT NULL,
  `created_at` TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_domain_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  TABLE: custom_categories (Child Categories)
-- ============================================================
CREATE TABLE `custom_categories` (
  `id`         INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `name`       VARCHAR(255)  NOT NULL,
  `domain`     VARCHAR(255)  NOT NULL,
  `created_at` TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_category_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  TABLE: admin_sessions
--  Note: expires_at is set by PHP (8 hours from login time)
-- ============================================================
CREATE TABLE `admin_sessions` (
  `session_id` VARCHAR(128)  NOT NULL,
  `email`      VARCHAR(255)  NOT NULL,
  `created_at` TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `expires_at` DATETIME      NOT NULL,

  PRIMARY KEY (`session_id`),
  INDEX `idx_expires` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  TABLE: quote_requests
-- ============================================================
CREATE TABLE `quote_requests` (
  `id`           INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `product_id`   VARCHAR(100)  DEFAULT NULL,
  `product_name` VARCHAR(500)  DEFAULT NULL,
  `name`         VARCHAR(255)  NOT NULL,
  `email`        VARCHAR(255)  NOT NULL,
  `phone`        VARCHAR(50)   DEFAULT NULL,
  `company`      VARCHAR(255)  DEFAULT NULL,
  `message`      TEXT          DEFAULT NULL,
  `status`       VARCHAR(20)   NOT NULL DEFAULT 'new' COMMENT 'new|in_progress|completed|archived',
  `created_at`   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  INDEX `idx_product`    (`product_id`(100)),
  INDEX `idx_status`     (`status`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  TABLE: uploaded_images
-- ============================================================
CREATE TABLE `uploaded_images` (
  `id`            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `original_name` VARCHAR(500)  NOT NULL,
  `stored_name`   VARCHAR(500)  NOT NULL,
  `file_path`     VARCHAR(1000) NOT NULL,
  `public_url`    VARCHAR(1000) NOT NULL,
  `file_size`     INT UNSIGNED  DEFAULT NULL COMMENT 'bytes',
  `mime_type`     VARCHAR(100)  DEFAULT NULL,
  `product_id`    VARCHAR(100)  DEFAULT NULL,
  `uploaded_at`   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (`id`),
  INDEX `idx_product_id` (`product_id`(100))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  SEED DATA — Sample products (image URLs, no base64 blobs)
-- ============================================================
INSERT INTO `products`
  (`id`, `name`, `domain`, `category`, `description`,
   `image`, `specs`, `features`, `applications`, `spec_table`, `featured`)
VALUES
(
  'pg-01',
  'BMK-PG 0 All SS Differential Pressure Gauge (Diaphragm)',
  'Pressure Instrumentation',
  'Pressure Gauges',
  'Differential pressure gauge with single diaphragm design, featuring an all stainless steel measuring system, external zero adjustment, and optional electric contacts.',
  'https://picsum.photos/400/300',
  '["Dial Size: DN100 / DN150","Range: 25 mbar to 16 bar","Accuracy: CL 1.6 / CL 2.5","Process Connection: 1/4 NPT (F) x 2","Ingress Protection: IP65","Execution: Dry / Liquid Filled","Material: All Stainless Steel"]',
  '["All SS measuring system for corrosion resistance","Single diaphragm design for accurate differential measurement","External zero adjustment for easy calibration","Available in dry and liquid-filled versions","Electric contact version available","IP65 ingress protection"]',
  '["Filter monitoring","Pump protection systems","Flow measurement systems","HVAC systems","Oil and Gas industry","Chemical and petrochemical plants","Water and wastewater treatment"]',
  '{"Dial Size":"DN100 / DN150","Range":"25 mbar to 16 bar","Accuracy":"CL 1.6 / CL 2.5","Ingress Protection":"IP65","Execution":"Dry / Liquid Filled","Measuring System":"All SS (Single Diaphragm)"}',
  1
),
(
  'pg-02',
  'Differential Pressure Gauge (Piston)',
  'Pressure Instrumentation',
  'Pressure Gauges',
  'Piston-type differential pressure gauge with a compact design, engineered for reliable measurement under high static pressure conditions up to 200 bar.',
  'https://picsum.photos/400/300',
  '["Dial Size: DN63 / DN100 / DN150","Range: 0 to 0.25 to 70 bar","Accuracy: +/-2%","Static Pressure: Up to 200 bar","Process Connection: 1/4 NPT (F) x 2","Ingress Protection: IP65"]',
  '["Compact and rugged design","Piston-type measuring system for durability","Suitable for high static pressure up to 200 bar","Accuracy +/-2% (ascending)","Available in multiple dial sizes"]',
  '["Hydraulic systems","Filter monitoring","Pump protection","Oil and Gas industry","Process industries","Chemical and petrochemical plants"]',
  '{"Dial Size":"DN63 / DN100 / DN150","Range":"0 to 70 bar","Accuracy":"+-2% Ascending","Static Pressure":"Up to 200 bar","Measuring System":"Piston Type"}',
  1
),
(
  'pg-03',
  'Homogenizer Pressure Gauge',
  'Pressure Instrumentation',
  'Pressure Gauges',
  'Specifically designed for homogenization processes requiring extreme pressure stability.',
  'https://picsum.photos/400/300',
  '["Range: Up to 1500 Bar","Dampening: High viscosity"]',
  '["Reinforced socket","Heavy duty movement","Pulsation resistant"]',
  '["Dairy Production","Chemical Processing"]',
  '{"Connection":"3/4 - 2 Sanitary","Dial":"100mm","Material":"SS316L"}',
  0
),
(
  'tg-01',
  'Bimetal Temperature Gauge',
  'Temperature Instrumentation',
  'Temperature Gauges',
  'Industrial grade bimetal thermometers for reliable direct-reading monitoring.',
  'https://picsum.photos/400/300',
  '["Range: -50 to 600 C","Accuracy: +-1%"]',
  '["Hermetically sealed","External zero adjustment","Rugged SS construction"]',
  '["Process Lines","HVAC","Boilers"]',
  '{"Stem Material":"SS316","Stem Dia":"6, 8, 10mm","Connection":"1/2 NPT/BSP"}',
  0
);

-- ============================================================
--  TABLE: blog_categories
-- ============================================================
CREATE TABLE IF NOT EXISTS `blog_categories` (
  `id`               INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `name`             VARCHAR(255)  NOT NULL,
  `slug`             VARCHAR(255)  NOT NULL,
  `description`      TEXT          DEFAULT NULL,
  `seo_title`        VARCHAR(255)  DEFAULT NULL,
  `meta_description` TEXT          DEFAULT NULL,
  `created_at`       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_blog_cat_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  TABLE: blog_tags
-- ============================================================
CREATE TABLE IF NOT EXISTS `blog_tags` (
  `id`               INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `name`             VARCHAR(255)  NOT NULL,
  `slug`             VARCHAR(255)  NOT NULL,
  `seo_title`        VARCHAR(255)  DEFAULT NULL,
  `meta_description` TEXT          DEFAULT NULL,
  `created_at`       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_blog_tag_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  TABLE: blog_posts
-- ============================================================
CREATE TABLE IF NOT EXISTS `blog_posts` (
  `id`                      INT UNSIGNED   NOT NULL AUTO_INCREMENT,
  `title`                   VARCHAR(500)   NOT NULL,
  `slug`                    VARCHAR(500)   NOT NULL,
  `excerpt`                 TEXT           DEFAULT NULL,
  `content`                 LONGTEXT       NOT NULL,
  `featured_image`          VARCHAR(1000)  DEFAULT NULL,
  `featured_image_alt`      VARCHAR(500)   DEFAULT NULL,
  `author_name`             VARCHAR(255)   DEFAULT 'BMK Technical Team',
  `category_id`             INT UNSIGNED   DEFAULT NULL,
  `status`                  VARCHAR(50)    DEFAULT 'draft',
  `published_at`            DATETIME       DEFAULT NULL,
  `reading_time`            INT            DEFAULT 3,
  `is_featured`             TINYINT(1)     DEFAULT 0,
  `is_pinned`               TINYINT(1)     DEFAULT 0,
  `view_count`              INT            DEFAULT 0,
  `meta_title`              VARCHAR(500)   DEFAULT NULL,
  `meta_description`        TEXT           DEFAULT NULL,
  `focus_keyword`           VARCHAR(255)   DEFAULT NULL,
  `secondary_keywords`      TEXT           DEFAULT NULL,
  `canonical_url`           VARCHAR(1000)  DEFAULT NULL,
  `robots_index`            TINYINT(1)     DEFAULT 1,
  `robots_follow`           TINYINT(1)     DEFAULT 1,
  `og_title`                VARCHAR(500)   DEFAULT NULL,
  `og_description`          TEXT           DEFAULT NULL,
  `og_image`                VARCHAR(1000)  DEFAULT NULL,
  `twitter_title`           VARCHAR(500)   DEFAULT NULL,
  `twitter_description`     TEXT           DEFAULT NULL,
  `twitter_image`           VARCHAR(1000)  DEFAULT NULL,
  `created_at`              TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`              TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_blog_slug` (`slug`),
  KEY `idx_blog_status` (`status`),
  KEY `idx_blog_category` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  TABLE: blog_post_tags
-- ============================================================
CREATE TABLE IF NOT EXISTS `blog_post_tags` (
  `post_id` INT UNSIGNED NOT NULL,
  `tag_id`  INT UNSIGNED NOT NULL,
  PRIMARY KEY (`post_id`, `tag_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  TABLE: blog_slug_redirects
-- ============================================================
CREATE TABLE IF NOT EXISTS `blog_slug_redirects` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `old_slug`   VARCHAR(500) NOT NULL,
  `new_slug`   VARCHAR(500) NOT NULL,
  `created_at` TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_old_slug` (`old_slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



