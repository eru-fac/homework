# Digital Museum

Цифровий музей для перегляду та керування експонатами. Є три сторінки: головна, каталог та обране. Можна додавати, редагувати, видаляти, шукати експонати та додавати їх до обраного. Дані зберігаються у localStorage окремо для кожної адреси й порту.

## Технології
React, TypeScript, Vite, React Router, Docker, Nginx.

## Docker та оптимізація
Dockerfile.basic використовує node:22-alpine, копіює проєкт, встановлює залежності та запускає Vite. Оптимізований Dockerfile має два етапи: Node.js збирає проєкт у dist, а nginx:alpine запускає лише готові статичні файли. Node.js та node_modules не потрапляють у фінальний образ. Nginx налаштовано для маршрутів React Router.

Спочатку копіюються package*.json і встановлюються залежності, потім копіюється код. Це дозволяє повторно використовувати кеш при зміні CSS або React-коду. .dockerignore виключає node_modules, dist, .git та *.log.

Додаткові оптимізації:
- BuildKit cache mount (/root/.npm) зберігає кеш завантажених npm-пакетів між збірками.
- Мінімізація залежностей: лише React, React DOM та React Router у runtime-залежностях, без додаткових UI-бібліотек. Це зменшує кількість пакетів і обсяг збірки.

```bash
docker build -f Dockerfile.basic -t museum-basic:1.0 .
docker build -t museum:2.0 .
docker images
```

## Результати вимірювання версії 1.0
| Образ | Disk usage | Content size |
| --- | ---: | ---: |
| museum-basic:1.0 | 494 MB | 108 MB |
| museum:1.0 | 103 MB | 28.9 MB |

Зменшення Disk usage: 391 MB (79,1%). У Docker Hub стиснений розмір кожної версії — 27,53 MB.

## Docker Hub
https://hub.docker.com/r/sibua67/digital-museum/tags

- 1.0 — початковий дизайн.
- 2.0 — оновлені кольори фону, кнопок та рамка основного блоку. Поточний вихідний код відповідає версії 2.0.

```bash
docker pull sibua67/digital-museum:1.0
docker pull sibua67/digital-museum:2.0
docker run -d --name museum-v1 -p 8081:80 sibua67/digital-museum:1.0
docker run -d --name museum-v2 -p 8082:80 sibua67/digital-museum:2.0
```

Відкрити http://localhost:8081 або http://localhost:8082. Обидві версії завантажено та запущено з окремої директорії ~/museum-test без локальної збірки. Для перевірки localStorage додайте експонат, оновіть сторінку та перевірте, чи він залишився.
