FROM debian:trixie-slim

RUN apt-get update && apt-get install -y \
    php-cli php-mbstring php-xml php-curl \
    php-sqlite3 php-mysql unzip curl git \
    nodejs npm composer \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY . .

RUN composer install --no-interaction --prefer-dist --optimize-autoloader --no-scripts

RUN npm install

RUN npm run build

EXPOSE 8080

CMD ["php", "-S", "0.0.0.0:8080", "-t", "public"]
