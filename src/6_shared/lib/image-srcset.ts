export type ImageVariant = "poster" | "card" | "backdrop" | "photo"

type ImageSize = {
  width: number
  height: number
}

const YANDEX_SIZES: Record<ImageVariant, readonly ImageSize[]> = {
  poster: [
    { width: 150, height: 225 },
    { width: 300, height: 450 },
    { width: 400, height: 600 },
    { width: 600, height: 900 },
  ],
  card: [
    { width: 150, height: 225 },
    { width: 200, height: 300 },
    { width: 300, height: 450 },
    { width: 400, height: 600 },
  ],
  backdrop: [
    { width: 480, height: 270 },
    { width: 678, height: 380 },
    { width: 960, height: 540 },
    { width: 1344, height: 756 },
  ],
  photo: [
    { width: 100, height: 100 },
    { width: 300, height: 300 },
  ],
}

const YANDEX_SIZE_SUFFIX_RE = /\/\d+x\d+$/
const YANDEX_SIZE_RE = /\/(\d+)x(\d+)$/
const TMDB_SIZE_RE = /\/t\/p\/(?:w\d+|original)\//
const TMDB_WIDTHS = [200, 342, 500, 780] as const

function buildYandexSrcSet(url: string, variant: ImageVariant): string | undefined {
  const match = url.match(YANDEX_SIZE_RE)
  if (!match) return undefined

  const candidates = YANDEX_SIZES[variant]
  const currentWidth = Number(match[1])
  const currentHeight = Number(match[2])
  const expectedRatio = candidates[0].width / candidates[0].height
  const currentRatio = currentWidth / currentHeight

  // Не подменяем портретный постер на размеры 16:9 (например, если backdrop
  // на CDN отсутствовал и API вернул постер в качестве фона).
  if (Math.abs(currentRatio - expectedRatio) > 0.03) return undefined

  return candidates
    .map(({ width, height }) => {
      const candidate = url.replace(YANDEX_SIZE_SUFFIX_RE, `/${width}x${height}`)
      return `${candidate} ${width}w`
    })
    .join(", ")
}

function buildTmdbSrcSet(url: string): string | undefined {
  if (!url.includes("image.tmdb.org/t/p/") || !TMDB_SIZE_RE.test(url)) {
    return undefined
  }

  return TMDB_WIDTHS.map(
    (width) => `${url.replace(TMDB_SIZE_RE, `/t/p/w${width}/`)} ${width}w`,
  ).join(", ")
}

export function getImageSrcSet(
  url: string | undefined,
  variant: ImageVariant,
): string | undefined {
  if (!url) return undefined
  return buildYandexSrcSet(url, variant) ?? buildTmdbSrcSet(url)
}
