# Hostinger Deployment Guide — BMK Industries

This guide explains how to deploy the website and its PHP backend to Hostinger shared hosting.

---

## 1. Create a MySQL Database on Hostinger
1. Log in to your **Hostinger hPanel**.
2. Navigate to **Databases** → **MySQL Databases**.
3. Create a new database:
   - **MySQL Database Name:** e.g., `bmk_industries` (Hostinger will prefix it, e.g., `u123456789_bmk_industries`)
   - **MySQL Username:** e.g., `admin` (Hostinger will prefix it, e.g., `u123456789_admin`)
   - **Password:** Set a strong database password.
4. Save these details. You will need them in Step 3.

---

## 2. Import the Database Schema
1. In Hostinger hPanel, go to **Databases** → **phpMyAdmin** and click **Enter phpMyAdmin** next to your newly created database.
2. Select your database from the left-hand menu.
3. Click the **Import** tab at the top.
4. Click **Choose File** and select `database/bmk_industries.sql` from your project folder.
5. Click **Go** (or **Import**) at the bottom. This will create all required tables (`products`, `custom_domains`, `custom_categories`, etc.) and seed the database with initial products.

---

## 3. Update Database Configuration in the Code
1. Open the `api/config.php` file in your project.
2. Update the database constants with your Hostinger database details:
   ```php
   define('DB_HOST', 'localhost'); // Keep as localhost on Hostinger
   define('DB_NAME', 'u123456789_bmk_industries'); // Replace with your Hostinger DB name
   define('DB_USER', 'u123456789_admin');          // Replace with your Hostinger DB user
   define('DB_PASS', 'your_strong_password');       // Replace with your Hostinger DB password
   ```
3. (Optional) If you want to enable SMTP emails (for quotes and contact forms), set your Google App password in:
   ```php
   define('SMTP_PASS', 'your_google_app_password');
   ```

---

## 4. Build the Project
Run the build script in your local terminal:
```bash
npm run build
```
This compilation step will build the React front-end and automatically copy all required backend configurations, database scripts, `.htaccess`, and API files into the `dist/` directory.

---

## 5. Upload Files to Hostinger
1. In Hostinger hPanel, open the **File Manager** (or connect via FTP, like FileZilla).
2. Navigate to your domain's root folder (usually `public_html/`).
3. Upload the **contents** of the `dist/` folder directly into `public_html/`. 
   
   *Note: Your `public_html` directory should look like this after upload:*
   ```text
   public_html/
     ├── assets/
     ├── images/
     ├── api/
     │     ├── config.php
     │     ├── diag.php
     │     └── ...
     ├── database/
     │     └── bmk_industries.sql
     ├── data/
     │     └── products.json
     ├── .htaccess
     └── index.html
   ```

---

## 6. Sync Products (Optional)
If you need to re-synchronize the products from `data/products.json` into your MySQL database at any time:
1. Open your browser.
2. Navigate to: `http://yourdomain.com/api/sync_json_to_mysql.php`
3. You should see a success message indicating how many products were synced.

---

## 7. Verify Deployment
To ensure everything is connected and working:
1. Navigate to: `http://yourdomain.com/api/diag.php`
2. This runs a diagnostic check on the database connection and SMTP mail setup.
3. You should see: `✅ Connected to MySQL: <your_database_name>` and a list of tables and counts.
