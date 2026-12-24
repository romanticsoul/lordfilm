import type { ReactNode } from "react"

import { HeadContent, Scripts } from "@tanstack/react-router"

import { YANDEX_METRIKA_SCRIPT, YandexMetrika } from "@shared/lib/yandex-metrika"
import { Footer } from "@widgets/footer"
import { Header } from "@widgets/header"

import { ThemeProvider } from "../providers/theme-provider"

export function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <HeadContent />
        <script
          id="yandex-metrika"
          dangerouslySetInnerHTML={{ __html: YANDEX_METRIKA_SCRIPT }}
        />
      </head>
      <body className="min-h-svh bg-background font-sans text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <div className="flex min-h-svh flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </ThemeProvider>
        <YandexMetrika />
        <Scripts />
      </body>
    </html>
  )
}
