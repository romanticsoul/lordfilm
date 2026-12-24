import { createFileRoute, Link } from "@tanstack/react-router"

import { InfoPage } from "@pages/info"
import { SITE_CONTACT_EMAIL } from "@shared/config/site"
import { buildInfoPageHead } from "@shared/lib/info-seo"

export const Route = createFileRoute("/pravoobladateljam")({
  head: () =>
    buildInfoPageHead({
      title: "Правообладателям — LORDFILM",
      description:
        "Информация для правообладателей: LORDFILM не размещает видеофайлы, а каталог содержит описания и метаданные из открытых источников.",
      path: "/pravoobladateljam",
    }),
  component: RightsRoute,
})

function RightsRoute() {
  return (
    <InfoPage
      title="Правообладателям"
      lead="LORDFILM — каталог метаданных. Мы не размещаем, не храним и не транслируем видеофайлы."
      updated="24 декабря 2026"
      sections={[
        {
          heading: "Размещение материалов",
          paragraphs: [
            "На сайте публикуются названия, описания, рейтинги, постеры и сведения о съёмочных группах из открытых источников. Воспроизведение видео организуется через сторонние встроенные плееры, которые могут находиться на других доменах и не принадлежат LORDFILM.",
          ],
        },
        {
          heading: "Обращение правообладателя",
          paragraphs: [
            "Если вы являетесь правообладателем и считаете, что размещённые сведения или ссылка нарушают ваши права, направьте обращение с указанием страницы сайта, названия произведения и подтверждения прав. Мы проверим обращение и при необходимости удалим или ограничим доступ к соответствующей информации.",
          ],
          content: SITE_CONTACT_EMAIL ? (
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Электронная почта для обращений:{" "}
              <a
                href={`mailto:${SITE_CONTACT_EMAIL}`}
                className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
              >
                {SITE_CONTACT_EMAIL}
              </a>
            </p>
          ) : (
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Контактный адрес для обращений правообладателей будет опубликован здесь
              после запуска сайта на основном домене.
            </p>
          ),
        },
        {
          heading: "Дополнительно",
          content: (
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              С принципами формирования каталога можно ознакомиться в разделе{" "}
              <Link
                to="/editorial-policy"
                className="font-medium text-foreground underline underline-offset-4 transition-colors hover:text-primary"
              >
                «Редакционная политика»
              </Link>
              .
            </p>
          ),
        },
      ]}
    />
  )
}
