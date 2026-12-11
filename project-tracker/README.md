# Project Tracker
Навчальний застосунок для додавання, редагування, видалення та пошуку завдань, зміни їх статусів і призначення виконавців.

## Архітектура
Браузер → localhost:8081 → frontend (Nginx, React + TypeScript + Vite) → backend:3000 (Node.js, Express) → database:5432 (PostgreSQL).
Браузер використовує /api на адресі frontend, оскільки внутрішні DNS-імена Docker доступні контейнерам, а не браузеру. Nginx передає запити backend за DNS-іменем. Мережа web об'єднує frontend і backend; data — backend і database. PostgreSQL не публікує порт на хості. Іменований том postgres_data зберігає дані незалежно від контейнерів.

## Compose
services описує три сервіси; build збирає власні образи; image визначає готовий образ PostgreSQL; ports публікує frontend; volumes зберігає БД; networks визначає мережі; environment задає параметри БД; depends_on визначає порядок запуску, а healthcheck перевіряє готовність БД. Пароль навчальний, не для production.

## Запуск
```bash
docker compose up -d --build
docker compose ps
docker compose logs
```
Відкрити http://localhost:8081.

## Схема мережевої архітектури
```mermaid
flowchart LR
 B[Браузер] -->|localhost:8081| F[Frontend / Nginx :80]
 F -->|web / backend:3000| A[Backend / Node.js]
 A -->|data / database:5432| D[(PostgreSQL)]
 D --- V[(postgres_data)]
```

## Результати експериментів

### Початковий запуск
`docker compose up -d --build` створив три контейнери, дві мережі та том. PostgreSQL має статус healthy.

![01-build](screenshots/01-build.webp)

![02-containers](screenshots/02-containers.png)

![03-task](screenshots/03-task.webp)

### Зупинка та запуск
`docker compose stop` і `docker compose start`: тестове завдання залишилося.

![04-stop-start](screenshots/04-stop-start.png)

![05-task-after-start](screenshots/05-task-after-start.webp)

### Повторне створення
`docker compose down` і `docker compose up -d`: контейнери та мережі створено повторно, том і завдання збережено.

![06-down-up](screenshots/06-down-up.png)

![07-task-after-down](screenshots/07-task-after-down.webp)

### Видалення тому
`docker compose down -v` видалив том. Після запуску список порожній. Команда знищує дані.

![08-down-volume](screenshots/08-down-volume.png)

![09-empty](screenshots/09-empty.webp)

### Перебудова frontend
`docker compose up -d --build --no-deps frontend`: зібрано лише frontend.

![10-rebuild](screenshots/10-rebuild.webp)

### Зміна порту
Порт змінено з 8081 на 8085. Старий порт недоступний, новий повертає HTTP 200.

![11-port-change](screenshots/11-port-change.png)

![12-old-port](screenshots/12-old-port.webp)

![14-new-port-ui](screenshots/14-new-port-ui.webp)

![15-new-port-and-missing-db](screenshots/15-new-port-and-missing-db.webp)

### Некоректна конфігурація
Заміна services на service спричинила помилку валідації.

![13-invalid-config](screenshots/13-invalid-config.png)

### Видалення сервісу
У тестовій копії прибрано database. Compose повідомив, що backend залежить від невизначеного сервісу database.

![15-new-port-and-missing-db](screenshots/15-new-port-and-missing-db.webp)

### Відновлення
Повернуто початковий compose.yaml і порт 8081. Усі три сервіси працюють.

![16-restore](screenshots/16-restore.png)

![17-docker-desktop](screenshots/17-docker-desktop.webp)

## Порівняння команд
| Команда | Контейнери | Мережі проєкту | Іменований том |
|---|---|---|---|
| docker compose stop | Зупиняються | Зберігаються | Зберігається |
| docker compose down | Видаляються | Видаляються | Зберігається |
| docker compose down -v | Видаляються | Видаляються | Видаляється |

## Висновок
Docker Compose дозволяє керувати трьома сервісами одним файлом. Розділення мереж web і data обмежує прямий доступ frontend до бази даних. Іменований том забезпечує збереження записів після повторного створення контейнерів.
