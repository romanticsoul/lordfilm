import { brotliCompressSync, constants as zlibConstants, gzipSync } from "node:zlib"

type NitroAppLike = {
  fetch: (request: Request) => Response | Promise<Response>
}

const SECURITY_HEADERS: Record<string, string> = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "SAMEORIGIN",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
}

const COMPRESSIBLE_TYPES = [
  /^text\/html\b/i,
  /^application\/xml\b/i,
  /^text\/xml\b/i,
  /^text\/plain\b/i,
  /^text\/css\b/i,
  /^text\/javascript\b/i,
  /^application\/javascript\b/i,
  /^application\/json\b/i,
]

const MIN_COMPRESS_BYTES = 1024

function parseAcceptedEncodings(header: string | null): Map<string, number> {
  const result = new Map<string, number>()
  if (!header) return result
  for (const part of header.split(",")) {
    const [rawName, ...rawParams] = part.trim().split(";")
    const name = rawName?.trim().toLowerCase()
    if (!name) continue
    let quality = 1
    for (const rawParam of rawParams) {
      const [key, value] = rawParam.trim().split("=")
      if (key?.trim().toLowerCase() === "q") {
        const parsed = Number.parseFloat(value ?? "")
        if (Number.isFinite(parsed)) quality = parsed
      }
    }
    result.set(name, quality)
  }
  return result
}

function pickEncoding(header: string | null): "br" | "gzip" | null {
  const encodings = parseAcceptedEncodings(header)
  const br = encodings.get("br") ?? encodings.get("*") ?? 0
  const gzip = encodings.get("gzip") ?? encodings.get("*") ?? 0
  if (br > 0 && br >= gzip) return "br"
  if (gzip > 0) return "gzip"
  return null
}

function isHttps(request: Request): boolean {
  if (request.url.startsWith("https://")) return true
  const forwardedProto = request.headers.get("x-forwarded-proto")
  return forwardedProto?.split(",")[0]?.trim().toLowerCase() === "https"
}

export default function seoResponsePlugin(nitro: NitroAppLike): void {
  const originalFetch = nitro.fetch.bind(nitro)
  nitro.fetch = async (request: Request) => {
    const response = await originalFetch(request)
    const headers = new Headers(response.headers)

    for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
      if (!headers.has(name)) headers.set(name, value)
    }
    if (isHttps(request) && !headers.has("strict-transport-security")) {
      headers.set("strict-transport-security", "max-age=31536000; includeSubDomains")
    }

    const contentType = headers.get("content-type") ?? ""
    const cacheControl = headers.get("cache-control") ?? ""
    const alreadyEncoded = headers.has("content-encoding")
    const noTransform = /no-transform/i.test(cacheControl)
    const bodyAllowed =
      request.method !== "HEAD" &&
      response.status !== 204 &&
      response.status !== 206 &&
      response.status !== 304
    const shouldCompress =
      response.body !== null &&
      bodyAllowed &&
      !alreadyEncoded &&
      !noTransform &&
      COMPRESSIBLE_TYPES.some((pattern) => pattern.test(contentType))

    if (shouldCompress) {
      const encoding = pickEncoding(request.headers.get("accept-encoding"))
      if (encoding) {
        const raw = Buffer.from(await response.arrayBuffer())
        if (raw.byteLength >= MIN_COMPRESS_BYTES) {
          const compressed =
            encoding === "br"
              ? brotliCompressSync(raw, {
                  params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 4 },
                })
              : gzipSync(raw, { level: 6 })
          headers.set("content-encoding", encoding)
          headers.delete("content-length")
          const vary = headers.get("vary")
          if (!vary) headers.set("vary", "Accept-Encoding")
          else if (!/(?:^|,)\s*accept-encoding\s*(?:,|$)/i.test(vary)) {
            headers.set("vary", `${vary}, Accept-Encoding`)
          }
          return new Response(new Uint8Array(compressed), {
            status: response.status,
            statusText: response.statusText,
            headers,
          })
        }
        return new Response(new Uint8Array(raw), {
          status: response.status,
          statusText: response.statusText,
          headers,
        })
      }
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    })
  }
}
