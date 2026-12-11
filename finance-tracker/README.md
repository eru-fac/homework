# Finance Tracker

Finance Tracker — навчальний вебзастосунок для обліку доходів і витрат. Підтримує додавання, редагування, видалення, категорії, фільтрацію та розрахунок балансу.

## Архітектура
Браузер → localhost:8090 → frontend (Nginx:80) → backend (Node.js:3000) → database (PostgreSQL:5432) → postgres_data. Frontend і backend підключені до web; backend і database — до data. Браузер звертається до /api на тому самому origin, бо внутрішні DNS-імена Docker доступні контейнерам, а не браузеру. Nginx проксіює запити до backend:3000.

## Сервіси та Compose
services описує три сервіси; build збирає frontend і backend з власних Dockerfile; image задає postgres:16-alpine; ports публікує 8090:80; volumes монтує postgres_data у /var/lib/postgresql/data; networks розділяє web і data; environment задає параметри БД; depends_on визначає порядок запуску, backend очікує healthcheck PostgreSQL. Frontend збирається через Node.js і обслуговується Nginx. Backend використовує Express і pg, створює таблицю transactions та надає GET, POST, PUT, DELETE /api/transactions (PUT і DELETE з id). Паролі навчальні, не для production.

## Запуск і команди
Відкрити http://localhost:8090 після запуску.
```bash
docker compose up -d --build
docker compose ps
docker compose stop
docker compose start
docker compose down
docker compose up -d
docker compose down -v
docker compose build frontend
docker compose up -d --no-deps frontend
docker compose config
```

## Результати експериментів

### 1. Початкова збірка
Compose автоматично створив образи, мережі, том і три контейнери.

![Початкова збірка](screenshots/01.png)

### 2. Перелік контейнерів
Усі три сервіси запущено; PostgreSQL healthy, frontend опубліковано на 8090.

![Перелік контейнерів](screenshots/02.png)

### 3. Початковий стан
Застосунок відкрився, операцій немає.

![Початковий стан](screenshots/03.png)

### 4. Додавання операцій
Дохід 10 000 грн, витрата 1 000 грн, баланс 9 000 грн.

![Додавання операцій](screenshots/04.png)

### 5. Зупинка та запуск
docker compose stop / start: контейнери зупинено й запущено повторно. Backend при зупинці мав код 1, після запуску працював.

![Зупинка та запуск](screenshots/05.png)

### 6. Дані після start
Обидві операції та баланс 9 000 грн збережено.

![Дані після start](screenshots/06.png)

### 7. Видалення контейнерів
docker compose down видалив контейнери й мережі; том залишився. up -d створив контейнери повторно.

![Видалення контейнерів](screenshots/07.png)

### 8. Дані після down/up
Операції та баланс збережено.

![Дані після down/up](screenshots/08.png)

### 9. Видалення тому
docker compose down -v видалив том; наступний up -d створив новий.

![Видалення тому](screenshots/09.png)

### 10. Порожня база
Після видалення тому операції відсутні, баланс нульовий.

![Порожня база](screenshots/10.png)

### 11. Збірка frontend
docker compose build frontend та up -d --no-deps frontend: зібрано лише frontend із кешем; інші контейнери не пересоздано.

![Збірка frontend](screenshots/11.png)

### 12. Зміна порту
Публікацію змінено з 8090:80 на 8095:80.

![Зміна порту](screenshots/12.png)

### 13. Новий порт
Застосунок доступний за localhost:8095.

![Новий порт](screenshots/13.png)

### 14. Старий порт
localhost:8090 повертає ERR_CONNECTION_REFUSED.

![Старий порт](screenshots/14.png)

### 15. Некоректний параметр
Заміна services на service викликала помилку additional properties service not allowed.

![Некоректний параметр](screenshots/15.png)

### 16. Коректна конфігурація
Додаткова перевірка docker compose config: відображено три сервіси, мережі, том і порт 8095.

![Коректна конфігурація](screenshots/16.png)

### 17. Відсутня залежність
Перейменування database на database_test залишило backend без визначеної залежності; Compose відхилив конфігурацію.

![Відсутня залежність](screenshots/17.png)

### 18. Відновлення конфігурації
Відновлено compose.yaml і порт 8090, сервіси запущено.

![Відновлення конфігурації](screenshots/18.png)

### 19. Docker Desktop
Три контейнери працюють; frontend має публікацію 8090:80.

![Docker Desktop](screenshots/19.png)

## Висновок
stop зупиняє контейнери, down видаляє контейнери та мережі, але зберігає іменований том, down -v додатково видаляє том і дані. Експерименти підтвердили збереження даних, зміну порту, окрему збірку та перевірку конфігурації. Видалення тому допустиме лише для тестових даних або за наявності резервної копії.
