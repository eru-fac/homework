# Smart Hotel
React + TypeScript + Vite, Node.js, Nginx, Docker. Бронювання, скасування та статистика номерів. Дані зберігаються в пам'яті backend і скидаються після його перезапуску.

## Архітектура
![Схема](architecture.svg)
Frontend та backend використовують frontend-network. Backend та analytics використовують analytics-network. Nginx передає /api/ до hotel-backend:3000 через DNS Docker. Backend звертається до hotel-analytics:3001. Лише frontend публікує порт 8080:80.

## Запуск
```bash
docker network create frontend-network
docker network create analytics-network
docker build -t hotel-frontend ./frontend
docker build -t hotel-backend ./backend
docker build -t hotel-analytics ./analytics
docker run -d --name hotel-analytics --network analytics-network hotel-analytics
docker run -d --name hotel-backend --network frontend-network hotel-backend
docker network connect analytics-network hotel-backend
docker run -d --name hotel-frontend --network frontend-network -p 8080:80 hotel-frontend
```
Відкрити http://localhost:8080.

Якщо мережі вже існують, повторно створювати їх не потрібно.

## Перевірки та результати
- `docker network ls` та `docker network inspect` підтвердили дві окремі мережі. Backend підключений до обох.
- `docker exec hotel-frontend ping -c 3 hotel-backend` та `docker exec hotel-backend ping -c 3 hotel-analytics` — успішно, 0% втрат. Frontend не розпізнає ім’я hotel-analytics.
- `docker network disconnect analytics-network hotel-backend` — DNS analytics перестав працювати з backend. Після `docker network connect analytics-network hotel-backend` зв’язок відновився. Окремий скриншот браузера під час відключення відсутній.
- Після видалення analytics його DNS-ім’я не розпізнавалося; після повторного створення з тим самим ім’ям ping успішний. IP у цьому досліді залишився 172.22.0.2, але не гарантується.
- `docker exec hotel-frontend wget -S -O /dev/null http://hotel-backend:3000/api/rooms` — HTTP 200. `curl -I http://localhost:8080` — HTTP 200. `curl --max-time 5 http://localhost:3000` — з’єднання відхилено, бо порт не опубліковано.
- `docker stop hotel-frontend hotel-backend hotel-analytics` та `docker start hotel-analytics hotel-backend hotel-frontend` — усі три контейнери знову мають статус Up.
- У браузері після перевірок заброньовано два номери: усього 3, зайнято 2, вільно 1.

## Обґрунтування
Frontend має доступ лише до backend, який передає дані сервісу аналітики. Розділення мереж зменшує кількість прямих зв’язків між сервісами. Публікується лише порт frontend. DNS дозволяє звертатися до контейнерів за іменами без фіксації IP.

## Скриншоти
- [Наявні Docker-мережі](screenshots/01-networks.png)
- [Збірка frontend](screenshots/02-build-frontend.png)
- [Збірка backend](screenshots/03-build-backend.png)
- [Збірка analytics](screenshots/04-build-analytics.png)
- [Створені образи](screenshots/05-images.png)
- [Запуск трьох контейнерів](screenshots/06-containers.png)
- [Початковий стан застосунку](screenshots/07-browser.png)
- [DNS та ізоляція сервісів](screenshots/08-dns.png)
- [Склад frontend-network](screenshots/09-frontend-network.png)
- [Склад analytics-network](screenshots/10-analytics-network.png)
- [Відключення та відновлення мережі](screenshots/11-reconnect.png)
- [Зупинка та повторний запуск](screenshots/12-restart.png)
- [Повторне створення analytics та перевірка портів](screenshots/13-dns-ports.png)
- [Бронювання та оновлення статистики](screenshots/14-booking.png)
- [Додаткова перевірка портів і мережі](screenshots/15-final.png)
