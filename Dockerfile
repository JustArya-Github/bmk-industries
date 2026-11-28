# Multi-stage Dockerfile for BMK Industries (PHP 8.2 + Apache + React Built Frontend)

# Stage 1: Build the React frontend with Vite
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY package*.json ./
RUN npm ci || npm install
COPY . ./
RUN npm run build

# Stage 2: Serve React frontend and PHP API with Apache
FROM php:8.2-apache

# Enable Apache mod_rewrite for React client-side routing & clean URLs
RUN a2enmod rewrite

# Install SQLite PDO extension & necessary libraries
RUN apt-get update && apt-get install -y \
    libsqlite3-dev \
    && docker-php-ext-install pdo pdo_sqlite \
    && rm -rf /var/lib/apt/lists/*

# Set working directory to Apache root
WORKDIR /var/www/html

# Copy built frontend and backend from dist folder
COPY --from=frontend-builder /app/dist/ ./

# Ensure write permissions for SQLite database and data folder
RUN chown -R www-data:www-data /var/www/html \
    && chmod -R 775 /var/www/html/database /var/www/html/data 2>/dev/null || true

# Configure Apache port according to Render's $PORT env variable (default 80)
RUN sed -i 's/80/${PORT}/g' /etc/apache2/sites-available/000-default.conf /etc/apache2/ports.conf

ENV PORT=80
EXPOSE 80

CMD ["apache2-foreground"]
