import { createFileRoute } from "@tanstack/react-router"

import { InfoPage } from "@pages/info"
import { buildInfoPageHead } from "@shared/lib/info-seo"
import { YANDEX_METRIKA_ID } from "@shared/lib/yandex-metrika"

export const Route = createFileRoute("/privacy")({
  head: () =>
    buildInfoPageHead({
      title: "Политика конфиденциальности",
      description:
        "Какие данные обрабатывает LORDFILM: настройки интерфейса, серверные журналы, Яндекс Метрика и обращения по электронной почте.",
      path: "/privacy",
    }),
  component: PrivacyRoute,
})

function PrivacyRoute() {
  return (
    <InfoPage
      title="Политика конфиденциальности"
      lead="Мы обрабатываем минимальный объём данных, необходимый для работы сайта."
      updated="25 декабря 2026"
      sections={[
        {
          heading: "Какие данные используются",
          bullets: [
            "настройки интерфейса (выбранная тема) хранятся только в localStorage вашего браузера;",
            "сервер может вести стандартные технические журналы: IP-адрес, тип браузера, запрошенный адрес и время запроса;",
            "для веб-аналитики подключена Яндекс Метрика: сервис использует cookie и собирает обезличенные данные о посещениях, переходах, кликах и параметрах устройства;",
            "письма, отправленные на адрес обратной связи, используются только для ответа на обращение;",
            "встроенные плееры Turbo и Vibix, а также сторонние CDN изображений могут получать технические данные запроса (включая IP-адрес, cookie и параметры браузера) согласно собственным политикам.",
          ],
        },
        {
          heading: "Файлы cookie и аналитика",
          paragraphs: [
            `Каталог не требует регистрации и не устанавливает собственные рекламные cookie. Для оценки посещаемости и улучшения сайта используется сервис Яндекс Метрика (счётчик № ${YANDEX_METRIKA_ID}). Он устанавливает cookie и передаёт обезличенные статистические данные о визитах, просмотрах страниц, переходах и действиях на сайте.`,
            "Другие системы веб-аналитики и рекламные трекеры не подключены. Отключить cookie можно в настройках вашего браузера.",
          ],
          content: (
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Условия обработки данных Яндексом описаны в{" "}
              <a
                href="https://yandex.ru/legal/confidential/"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
              >
                политике конфиденциальности Яндекса
              </a>
              .
            </p>
          ),
        },
        {
          heading: "Обращения",
          paragraphs: [
            "Вопросы, связанные с персональными данными и работой сайта, можно направить через контакт, указанный в разделе «Правообладателям». Мы отвечаем в разумный срок.",
          ],
        },
      ]}
    />
  )
}
