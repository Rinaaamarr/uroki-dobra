# Уроки добра

Локализованное приложение React 19, TypeScript и Vite 8. Работает на одном устройстве учителя. Сервер приложений и регистрация не нужны. Проверено с Node.js 24 и Chromium из /usr/bin/chromium.

## Запуск

Выполните `npm ci`, затем `npm run dev -- --port 5173`. Откройте http://localhost:5173/. Для проверки сборки выполните `npm run build` и `npm run preview -- --port 4173`. Во втором терминале задайте URL работающего сервера.

```sh
export URL=http://localhost:4173/
npm test
for suite in edges routes session replay explanation refine polish direct feedback loading
do
  node "tests/$suite.mjs" || exit 1
done
```

Снимки и PDF создаются в work. Проверять 1920×1080, 1440×900, 1366×768, 1280×800, 1024×768, 768×1024, 390×844, 360×800. Для замеров запускайте loading отдельно без параллельных тестов. При проверке кэша учитывайте заголовки сервера.

## GitHub Pages

Адрес сайта — https://rinaaamarr.github.io/uroki-dobra/. При отправке в main или ручном запуске Deploy GitHub Pages workflow собирает проект на Node.js 24 и публикует только dist. В Settings → Pages источник должен быть GitHub Actions.

Для локальной проверки после npm ci выполните обе команды в одном терминале.

```sh
export SITE_URL=https://rinaaamarr.github.io/uroki-dobra/
npm run build && npm run preview -- --port 4173
```

Базовый путь берётся из SITE_URL. Для тестов этой сборки задайте URL=http://localhost:4173/uroki-dobra/. Маршруты используют фрагменты, например /uroki-dobra/#guide и /uroki-dobra/#class. Без SITE_URL локальный запуск работает в корне.
