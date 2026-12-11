# EmoLyrics Lite

Веб-приложение для поиска музыки, прослушивания треков через YouTube с синхронизированными текстами песен (по словам и строкам), ведения коллекции любимых треков и управления пользовательскими плейлистами.
[labs.emolyrics.ru](labs.emolyrics.ru)
![Плеер](docs/screenshots/player.gif)

## Стек технологий
- **Фреймворк:** Vue 3
- **Сборщик:** Vite 8
- **Стилизация:** Tailwind CSS v4, шрифт Play, иконки Lucide
- **Управление состоянием:** Pinia 3
- **Рендер текстов:** @braccato/core

## Структура проекта

```text
src/
├── assets/          # Логотипы, иконки, заглушки обложек и стили текстов
├── components/      # Переиспользуемые UI-компоненты (поиск, плеер, диалоги, таблицы, лоадеры)
├── composables/     # Композаблы (useRequest, useLyricsVariants, useTrackSorting)
├── features/        # Интеграция с YouTube IFrame API
├── services/        # Работа с внешними и бэкенд API (iTunes, YouTube, auth, playlists, lyrics)
├── stores/          # Pinia-сторы (auth, favorites, player)
├── utils/           # Чистые утилиты (форматирование времени, фильтрация, подготовка текстов)
├── views/           # Страницы (HomeView, FavoritesView, PlaylistsView, PlayerView)
├── App.vue          # Корневой макет с навигацией, поиском и доком плеера
├── router.js        # Маршруты Vue Router + fallback-редирект на главную
└── main.js          # Точка входа (Vue + Pinia + persistedstate + Router)
```

## Запуск проекта локально

### Требования
- **Node.js** `^20.19.0` или `>=22.12.0`
- **npm**

### Установка и запуск

1. Клонируйте репозиторий и установите зависимости:
   ```bash
   git clone https://github.com/eazyyz/emolyrics_lite
   cd emoLyrics_lite
   npm install
   ```

2. При необходимости переопределите адрес бэкенда для Vite-прокси `/api` (по умолчанию используется `https://api.emolyrics.ru`):
   ```bash
   cp .env.example .env.local
   ```

3. Запустите сервер разработки:
   ```bash
   npm run dev
   
## Интерфейс

### Главная
![Главная](docs/screenshots/home.png)

### Поиск треков
![Поиск треков](docs/screenshots/search.png)

### Любимые треки
![Любимые треки](docs/screenshots/favorites.png)

### Плейлисты
![Плейлисты](docs/screenshots/playlists.png)
