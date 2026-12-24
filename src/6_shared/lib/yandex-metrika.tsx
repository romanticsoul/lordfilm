import { useRouterState } from "@tanstack/react-router"
import { useEffect, useRef } from "react"

export const YANDEX_METRIKA_ID = 115557471

const YANDEX_METRIKA_SCRIPT_ID = "yandex-metrika"

export const YANDEX_METRIKA_SCRIPT = `
(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
m[i].l=1*new Date();
for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
})(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=${YANDEX_METRIKA_ID}', 'ym');

ym(${YANDEX_METRIKA_ID}, 'init', {ssr:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});
`

type YandexMetrikaFunction = (...args: unknown[]) => void

type YandexMetrikaWindow = Window & {
  ym?: YandexMetrikaFunction
  lordfilmMetrikaInitialized?: boolean
}

export function YandexMetrika() {
  const locationKey = useRouterState({
    select: (state) => `${state.location.pathname}${state.location.searchStr}`,
  })
  const previousUrlRef = useRef<string | null>(null)

  useEffect(() => {
    const metrikaWindow = window as YandexMetrikaWindow
    if (metrikaWindow.lordfilmMetrikaInitialized) return
    metrikaWindow.lordfilmMetrikaInitialized = true

    if (document.getElementById(YANDEX_METRIKA_SCRIPT_ID)) return

    const script = document.createElement("script")
    script.id = YANDEX_METRIKA_SCRIPT_ID
    script.textContent = YANDEX_METRIKA_SCRIPT
    document.head.appendChild(script)
  }, [])

  useEffect(() => {
    const currentUrl = `${window.location.origin}${locationKey}`
    const previousUrl = previousUrlRef.current

    if (previousUrl === null) {
      previousUrlRef.current = currentUrl
      return
    }
    if (previousUrl === currentUrl) return

    previousUrlRef.current = currentUrl

    const ym = (window as YandexMetrikaWindow).ym
    if (typeof ym !== "function") return

    ym(YANDEX_METRIKA_ID, "hit", currentUrl, { referer: previousUrl })
  }, [locationKey])

  return (
    <noscript
      dangerouslySetInnerHTML={{
        __html: `<div><img src="https://mc.yandex.ru/watch/${YANDEX_METRIKA_ID}" style="position:absolute; left:-9999px;" alt="" /></div>`,
      }}
    />
  )
}
