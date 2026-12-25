# LORDFILM

Онлайн-кинотеатр: фильмы, сериалы, мультфильмы и аниме. Каталог работает на реальных
данных через отдельный HTTP API-слой `poiskkino-api` (проект `../poiskkino-sync/api`).

## Стек

- **TanStack Start** + **TanStack Router** (file-based routing, типизированные search params, SSR)
- **React 19** + **Vite 8** + **Nitro**
- **Tailwind CSS v4** + **shadcn/ui** (Base UI, стиль `base-maia`) + **Tabler Icons**
- **FSD-структура**: `src/1_app` … `src/6_shared`

## Запуск

Сначала поднимите API каталога (он читает общую SQLite-базу из `poiskkino-sync`):

```bash
cd ../poiskkino-sync
bun run api          # http://127.0.0.1:3001
```

Затем запустите сайт:

```bash
bun install
bun run dev          # http://localhost:3000
bun run build        # сборка в .output
bun run start        # production-сервер (bun .output/server/index.mjs)
```

Если API запущен на другом адресе, задайте `POISKKINO_API_URL` в `.env` (см.
`.env.example`).

## Проверки

```bash
bun check          # проверка типов (встроенный TypeScript от Bun)
bun lint           # линт + type-aware правила
bun fmt --check    # проверка форматирования
```

## Данные

Все запросы к каталогу идут на стороне сервера через `createServerFn` (TanStack Start
server functions) — браузер не обращается к API напрямую:

- `src/6_shared/api/poiskkino/` — транспортный слой: DTO-типы и
  `client.server.ts` с «сырым» `requestPoiskkino`, обработкой ошибок и таймаутом;
- `src/5_entities/media/api/server-fns.ts` — server functions для списка/поиска,
  карточки, похожих тайтлов, подборок для главной и live-подсказок поиска;
- `src/5_entities/media/api/map-poiskkino.ts` — адаптер DTO API → доменная модель
  `Media` (`GetMediaParams` → query-параметры `/v1/movies`, пагинация `page/limit`,
  жанры, фильтры ПоискКино `+`/`!`, сортировки);
- функции `src/5_entities/media/api/get-*.ts` — обёртки, которыми пользуются
  route-loader’ы и страницы;
- `src/6_shared/api/poiskkino/client.server.ts` читает `POISKKINO_API_URL`
  (по умолчанию `http://127.0.0.1:3001`) только внутри серверных функций.

Что уже подключено:

- главная: свежие популярные фильмы/сериалы в hero (`средний рейтинг 6+`, `10 000+`
  голосов, последние 3 года), топ-10 по среднему рейтингу среди популярных
  фильмов/сериалов, ряды по типам (свежие тайтлы со средним рейтингом `6+` и
  `1000+` голосами), реальный счётчик тайтлов; сортировка «По популярности»
  использует кросс-платформенный показатель API `popularity` (насыщенные голоса
  КП/IMDb/TMDB с весами 35/45/20% и множителем редакционного качества), поэтому
  лента не перекошена в сторону локальных тайтлов с большими голосами КП;
- коллекции (`/movies`, `/series`, `/cartoon`, `/anime`, региональные, студийные,
  «Про войну» и др.) с фильтрами по жанру/году/региону/сортировке и пагинацией;
  чипы подборок на страницах убраны; базовая лента показывает только качественные
  тайтлы (средний рейтинг `6–10`, `1000+` голосов КП), из фильмов и сериалов
  исключены документальные, музыкальные и концертные жанры, из анимации — «для
  взрослых»; остальной каталог доступен через поиск;
- динамические URL фильтров в каноническом порядке `жанр/год/место`:
  `/series/istoriya`, `/series/2024-2026`, `/series/europe`,
  `/series/istoriya/2024-2026/europe`, `/series/istoriya/europe`; H1, title,
  description и canonical собираются из выбранных фильтров; сортировка остаётся
  query-параметром `?s=`, пагинация — `?p=`;
- фильтр по «киношным» регионам в каталоге и поиске: Россия и СНГ, Северная
  Америка, Европа, Турция и Ближний Восток, Восточная Азия, Южная и
  Юго-Восточная Азия, Латинская Америка, Африка, Австралия и Океания; у
  копродукций регион определяется по любой из производящих стран;
- страны на странице тайтла ведут на отдельные страницы стран (например,
  `/series/rossiya`, `/movies/ssha`), которые также поддерживают жанр, год и
  сортировку: `/series/istoriya/rossiya`, `/series/istoriya/2024-2026/rossiya`;
- SEO-подборки по жанру, году, региону/стране с уникальными H1,
  title/description, self-canonical, хлебными крошками по шагам фильтра
  (`жанр → год → место`), связанными подборками и JSON-LD `CollectionPage` +
  `ItemList` + `BreadcrumbList`; неверный порядок сегментов 301-редиректит на
  канонический путь, конфликт региона и страны даёт 404; тонкие/пустые подборки,
  служебные жанры «мультфильм»/«аниме» и нестандартная сортировка получают
  `noindex, follow`; связанные подборки и «убрать фильтр» ведут только на
  страницы с 6+ тайтлами; query-параметры на коллекциях используются только для
  сортировки (`?s=`) и пагинации (`?p=`), фильтры — только в пути;
- индексация: `/sitemap.xml` — `sitemapindex` (кэш на час), а дочерние `urlset`
  разбиты по типам страниц и чанкам до 45 000 URL:
  `/sitemaps/lists-N.xml` — главная, `/search`, `/about`, `/editorial-policy`,
  `/pravoobladateljam`, `/privacy`, базовые коллекции и все индексные
  facet-подборки с 6+ тайтлами; `/sitemaps/titles-N.xml` — страницы тайтлов
  `/watch/*` с image-тегами постеров (`image:loc` в Google Image Sitemap);
  `/sitemaps/title-people-N.xml` — страницы актёров `/watch/*/people`;
  `/sitemaps/persons-N.xml` — страницы персон с фото и фильмографией; при росте
  каталога каждый тип автоматически делится на следующие `N`; `/robots.txt`
  указывает на sitemap;
- локальные trust-страницы с уникальным текстом и JSON-LD (`AboutPage`/`WebPage`
  - `BreadcrumbList`), ссылки в подвале и в SEO-блоке главной;
- HTTP-слой Nitro: brotli/gzip для HTML, XML sitemap и текстовых ответов,
  заголовки `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
  `Permissions-Policy`, а при HTTPS-запросе — `Strict-Transport-Security`;
- полнотекстовый поиск `/search`: H1 и интро, FTS5-поиск по `q`, фильтры по
  жанру/году/сортировке и пагинация; базовый `/search` индексируется и входит в
  sitemap, query-состояния и фильтры получают `noindex, follow` и canonical на
  `/search`, для страницы выводится JSON-LD `SearchResultsPage` + `SearchAction`
  - `ItemList`;
- подсказки в шапке с debounce и запросом к API по мере ввода;
- карточка `/watch/$slug`: описание, средний рейтинг (редакционная оценка на
  основе КП, IMDb и TMDB с байесовским сглаживанием и весами по голосам),
  режиссёр, актёры с фото и ролями (профессиями), страны, жанры, студия, статус,
  сезоны/эпизоды (счётчики), топ-250, блок «Смотрите также»;
- «Смотрите также» запрашивает `/v1/movies/:id/similar`: тот же тип, жанровая
  близость с учётом покрытия жанров источника, бонус за совпадение названия
  (ремейки/экранизации), совместимый регион и общие страны, бонусы за
  съёмочную группу/студию, качество по среднему рейтингу и кросс-платформенной
  популярности, близость года и возраста; выдача детерминированная;
- страница актёров и создателей `/watch/$slug/people`: полный список участников,
  сгруппированный по ролям (актёры, режиссёры, сценаристы, продюсеры и т.д.),
  с кнопкой возврата к фильму и ссылками на страницы персон;
- страница персоны `/person/$slug`: фото, профессии, доступные биографические
  данные, факты и пагинированная фильмография с ролями и ссылками на тайтлы;
- SEO: self-referencing canonical для каждой страницы (включая `?p=` у
  пагинации), Open Graph/Twitter с `og:locale`, `og:image` (фон/постер/фото
  первого тайтла в коллекциях, alt и размеры), JSON-LD `Movie`/`TVSeries` с
  `actor`, `director`, средним рейтингом, длительностью, возрастным рейтингом,
  странами и студией; на главной — `WebSite` + `SearchAction` + `Organization`;
  на поиске — `SearchResultsPage` + `ItemList`; для коллекций и facet-подборок —
  `CollectionPage` + `ItemList` + `BreadcrumbList`, у пагинации в title и
  description добавляется номер страницы, а позиции `ItemList` продолжаются с
  учётом страницы; `BreadcrumbList`, `ItemList` для списка участников и
  `ProfilePage` + `Person` для страниц персон; 301 для неканонических slug'ов
  тайтлов и персон, `noindex` у 404;
- изображения: адаптивные `srcset` под размеры постеров, фонов и фото
  (`150/200/300/400w` для карточек, `150/300/400/600w` для крупных постеров,
  `480–1344w` для фонов); Yandex CDN отдаёт WebP по `Accept`; отложенная
  загрузка через `IntersectionObserver` (`rootMargin: 200px` по вертикали) —
  соседние слайды каруселей и нижние ряды не скачиваются до приближения к
  видимой области; `eager` + `fetchPriority="high"` только для LCP-изображений,
  `decoding="async"`, `width`/`height`, скелетоны и preconnect к CDN;
- аналитика: Яндекс Метрика (счётчик `115557471`) — инлайн-скрипт с кодом
  счётчика рендерится в `<head>` на сервере в `RootDocument` (как в исходном
  `movie-site`, но без клиентской задержки), параметры `ssr`, `clickmap`,
  `ecommerce`, `trackLinks`, `accurateTrackBounce`; SPA-переходы между
  страницами отправляются через `ym(id, "hit", ...)` с сохранением referer,
  для браузеров без JS есть `noscript`-пиксель; данные раскрыты в политике
  конфиденциальности;
- ПоискКино отдаёт фото персон и профессию (`actor`, `director`, ...), но не
  имена персонажей; поэтому в карточках показываются фото и роли-профессии,
  без выдуманных имён героев;
- плеер: собственное ядро провайдеров (`src/5_entities/media/api/players/`) —
  каждый источник подключается отдельным провайдером и возвращает источник
  `iframe` или `embed`; основной провайдер — **Vibix** (серверный запрос к
  `/api/v1/publisher/videos/kp/{kpId}` с токеном `VIBIX_API_TOKEN`, кэш 6 ч,
  `<ins>` + официальный SDK `graphicslab.io` загружается только на странице
  просмотра, встроенный тёмный монохромный дизайн `data-design="2"` (тёмные
  селекты с белым текстом) и `data-norewind="true"` (без кнопок перемотки ±15 с));
  **Turbo** остаётся запасным fallback-провайдером: серверный запрос к
  `https://api.turbo.ms/v1/content/titles?site_id=<id>&kinopoisk_id=<id>` с
  токеном `TURBO_API_TOKEN`, кэш 24 ч, из ответа берётся готовый `embed_url`
  (iframe); при
  одном провайдере таб не показывается, при двух и более вкладки идут в порядке
  провайдеров, ошибка/отсутствие видео у Vibix не мешает Turbo; если источников
  нет — заглушка.

## Структура

- `src/routes/` — файловые маршруты TanStack Router (`/`, `/$collection`, `/search`, `/watch/$slug`, `/watch/$slug/people`, `/person/$slug`)
- `src/1_app/` — shell документа, провайдеры темы, глобальные стили
- `src/2_pages/` — страницы: `home`, `collection`, `search`, `watch`, `person`, `not-found`, `error`
- `src/3_widgets/` — `header`, `footer`
- `src/4_features/` — фильтры, пагинация, форма поиска
- `src/5_entities/` — доменные модели, API-адаптеры и UI: `media`, `person`
- `src/6_shared/` — UI-кит shadcn, утилиты, конфиг сайта, транспортный клиент API

## Переменные окружения

- `POISKKINO_API_URL` — адрес API каталога на сервере (по умолчанию
  `http://127.0.0.1:3001`);
- `TURBO_API_TOKEN` — серверный Bearer-токен Turbo API (в браузер не попадает;
  без него Turbo-провайдер возвращает пустой список);
- `TURBO_SITE_ID` — ID сайта в кабинете Turbo (по умолчанию `504`);
- `TURBO_API_URL` — базовый URL Turbo API (по умолчанию
  `https://api.turbo.ms/v1`);
- `VIBIX_API_TOKEN` — серверный Bearer-токен Vibix API (в браузер не попадает;
  без него Vibix-провайдер возвращает пустой список и остаётся только Turbo);
- `VIBIX_API_URL` — базовый URL Vibix API (по умолчанию
  `https://vibix.org/api/v1`);
- `VITE_SITE_URL` — публичный адрес сайта для canonical, Open Graph, sitemap и
  JSON-LD. На сервере читается из runtime-окружения (приоритет) и из build-time
  переменной; в браузере при пустой build-time переменной используется
  `window.location.origin`. Для локальной разработки по умолчанию
  `http://localhost:3000`;
- `VITE_CONTACT_EMAIL` — адрес для обращений правообладателей на странице
  `/pravoobladateljam` (если не задан, используется `copyright@<домен>` из
  `VITE_SITE_URL`).

## Деплой

Сайт собирается и деплоится через GitHub Actions (`.github/workflows/deploy.yml`):
каждый push в `main` (или ручной `workflow_dispatch`) проходит `typecheck`,
`lint`, `format:check`, собирает Docker-образ сайта и пушит его в GHCR
(`ghcr.io/theromanticsoul/lordfilm:<sha>` и `:latest`), затем подключается по SSH
к VPS и обновляет контейнер приложения.

На VPS в `/opt/lordfilm` лежат:

- `docker-compose.yml` и `Caddyfile` из каталога `deploy/`;
- `.env` с `APP_IMAGE`, `SITE_DOMAIN`, `SITE_URL`, `VIBIX_API_TOKEN`,
  `TURBO_API_TOKEN`;
- `api/` — исходники `poiskkino-api` и `Dockerfile` для локального образа
  `lordfilm-api:local`;
- `scanner/` — исходники `poiskkino-sync` и `scanner.ts` для локального образа
  `lordfilm-scanner:local`;
- `scanner.env` — API-ключи ПоискКино для фонового сканера (не входит в git);
- `data/media.db` — SQLite-база каталога (общая для API и сканера, режим WAL).

Compose поднимает четыре контейнера: `caddy` (80/443, автоматический HTTPS для
домена из `SITE_DOMAIN`, пока не задан — HTTP на `:80`), `app` (Nitro-сервер
сайта, кэш facet-строк в volume `/app/.cache`), `api` (внутренний HTTP API на
`api:3001`, наружу не публикуется; читает базу только в режиме read-only) и
`scanner` (фоновый цикл `poiskkino-sync`: раз в сутки `sync`, затем обогащение
`person-profiles → collections → images → seasons → movie-extra`; при
исчерпании суточного лимита ждёт сброса ключей и продолжает работу).

Секреты репозитория для деплоя: `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`,
`VPS_KNOWN_HOSTS`. Переменные репозитория (необязательно): `VITE_SITE_URL`,
`VITE_CONTACT_EMAIL` — они передаются как build-args при сборке образа
(`VITE_CONTACT_EMAIL` при пустом значении заменяется на `copyright@<домен>`).
При смене домена обновите `SITE_DOMAIN` и `SITE_URL` в `/opt/lordfilm/.env` на
VPS, перезапустите compose (`docker compose up -d`) и при желании задайте
`VITE_SITE_URL` в GitHub Variables для пересборки образа.

API, база и сканер обновляются отдельно от CI сайта: в `/opt/lordfilm/api`
кладётся актуальный исходник `poiskkino-api` (с `Dockerfile`), в
`/opt/lordfilm/scanner` — исходник `poiskkino-sync` и `scanner.ts` (с
`Dockerfile`), в `/opt/lordfilm/data/media.db` — SQLite-база в режиме WAL
(каталог `data` монтируется в API и сканер; API открывает базу только
read-only). После обновления образов или кода выполняется
`docker compose up -d --build api scanner`. Логи сканера:
`docker compose logs -f scanner`.

## Дальше

- вывести сезоны и эпизоды из API на странице сериала (данные уже приходят в
  карточке, но UI пока показывает только счётчики);
- перевести справочник жанров/годов и подборки на `/v1/facets` и `/v1/genres`;
- добавить динамические подборки из `/v1/collections` и биографические поля
  персон из `person_profiles`, когда соответствующие таблицы API будут
  обогащены.
