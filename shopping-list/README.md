# Shopping List
React-застосунок: додавання, редагування та видалення товарів. Дані зберігаються у стані React до оновлення сторінки.

## Docker
```sh
docker build -t shopping-list:1.0 .
docker run -d --name shopping-list -p 5174:5173 shopping-list:1.0
```
Відкрити http://localhost:5174
