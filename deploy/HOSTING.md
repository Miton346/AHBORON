# AHBORON – Hosting and Deployment Guide

This guide covers a VPS (Ubuntu 22.04/24.04) and notes for cPanel shared hosting.

## 1. Server requirements
- PHP 8.2+ with: mbstring, xml, curl, zip, pdo_mysql, gd, bcmath, intl, fileinfo
- MySQL 8.0+ or MariaDB 10.6+ (with `mysqldump` installed for backups)
- Nginx or Apache, Composer 2, Node.js 20+
- HTTPS certificate (Let's Encrypt is free)

## 2. Create the database
```sql
CREATE DATABASE ahboron CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'ahboron'@'localhost' IDENTIFIED BY 'a-long-random-password';
GRANT ALL PRIVILEGES ON ahboron.* TO 'ahboron'@'localhost';
```

## 3. Deploy the code
```bash
sudo mkdir -p /var/www/ahboron/{releases,shared/storage}
# Upload and unzip the project into /var/www/ahboron/releases/1
cd /var/www/ahboron/releases/1
composer install --no-dev --optimize-autoloader
npm ci && npm run build
cp .env.example .env && php artisan key:generate
# Keep uploaded files and logs outside the release folder
rm -rf storage && ln -s /var/www/ahboron/shared/storage storage
ln -s /var/www/ahboron/shared/storage/app/public public/storage
ln -sfn /var/www/ahboron/releases/1 /var/www/ahboron/current
```

## 4. Configure `.env`
- `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://yourdomain.com`
- `DB_*` values from step 2
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12+ characters). Change the password after first login.
- `SESSION_SECURE_COOKIE=true`
- Never commit `.env`. Keep payment numbers in `.env` only.

## 5. Initialise
```bash
php artisan migrate --force
php artisan db:seed --force
php artisan storage:link
php artisan config:cache && php artisan route:cache && php artisan view:cache
```
Import the verified upazila list from the admin panel (Delivery → উপজেলা আমদানি).

## 6. Web server and HTTPS
- Nginx: copy `deploy/nginx.conf`, set the domain and PHP socket, then `sudo nginx -t && sudo systemctl reload nginx`.
- HTTPS: `sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com`
- Permissions: `sudo chown -R www-data:www-data /var/www/ahboron/shared/storage` and `chmod -R 775` on that folder.

## 7. Background jobs
- Scheduler: add the line in `deploy/cron.txt` to the web user's crontab. This runs the daily backup and session cleanup.
- Queue worker: copy `deploy/supervisor-queue.conf` to `/etc/supervisor/conf.d/`, then `sudo supervisorctl reread && sudo supervisorctl update`.

## 8. Backups
- Database: `php artisan backup:database` writes gzipped dumps to `storage/app/backups` (kept: 14). The daily schedule runs it at 02:00.
- Files: back up `shared/storage/app/public` (product and banner images) separately, for example with `rsync` to another machine.
- Copy the backup folder off the server regularly. A backup on the same disk is not a backup.
- Test a restore on a staging server before you need it.

## 9. Go-live checklist
- [ ] `APP_DEBUG=false`
- [ ] Admin password changed; a second Super Admin created
- [ ] Real product photos uploaded; placeholders removed
- [ ] Contact details, logo, and announcement set in Website Settings
- [ ] bKash and Nagad merchant numbers set in `.env` and enabled in Settings
- [ ] Delivery charges confirmed for every zone; districts assigned
- [ ] One test order placed end to end, then refunded or cancelled
- [ ] Sitemap submitted at https://yourdomain.com/sitemap.xml
- [ ] Backup restored once on a test server

## 10. Updating
```bash
cd /var/www/ahboron/releases && cp -r 1 2 && cd 2
composer install --no-dev --optimize-autoloader && npm ci && npm run build
php artisan migrate --force
ln -sfn /var/www/ahboron/releases/2 /var/www/ahboron/current
php artisan config:cache && php artisan route:cache && php artisan view:cache
sudo supervisorctl restart ahboron-worker:*
```

## Shared hosting (cPanel)
- Point the domain's document root to the `public` folder.
- Use the cPanel PHP selector for PHP 8.2+ and enable the extensions above.
- Run `composer install` locally, upload `vendor/`, then run the artisan commands through SSH or the cPanel terminal.
- The scheduler and queue worker need cPanel's Cron Jobs: `* * * * * php /home/USER/ahboron/artisan schedule:run`.
- Shared hosting often has no `mysqldump`. If backups fail there, use cPanel's MySQL backup tool instead.

## Testing on an Android phone (first deployment)
1. Deploy following sections 1 to 6 (or the shared hosting steps). You need a real HTTPS address, for example https://yourdomain.com.
2. Open the address in Chrome on the phone. Check: header logo, hero slider, product grid, product page (sizes, Add to Cart, Buy Now), cart, checkout, and the mobile menu.
3. Create a customer account, place a test order with Cash on Delivery, then sign in to /admin on the phone with ADMIN_EMAIL to check the order appears.
4. Use Chrome's menu → "Add to Home screen" to test the favicon and app-style launch.
5. If the page shows an error page, the storage link or permissions are usually the cause. Check storage/logs/laravel.log on the server.
