import type { PoiskkinoProblem, PoiskkinoQueryParams } from "./types"

const DEFAULT_API_URL = "http://127.0.0.1:3001"
const REQUEST_TIMEOUT_MS = 10_000

export class PoiskkinoApiError extends Error {
  readonly status: number
  readonly code: string | undefined

  constructor(status: number, message: string, code?: string) {
    super(message)
    this.name = "PoiskkinoApiError"
    this.status = status
    this.code = code
  }
}

function getApiBaseUrl(): string {
  return (process.env.POISKKINO_API_URL ?? DEFAULT_API_URL).replace(/\/+$/, "")
}

function buildUrl(path: string, query: PoiskkinoQueryParams): URL {
  const url = new URL(path, `${getApiBaseUrl()}/`)
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue
    if (typeof value === "object") {
      for (const item of value) {
        if (item !== "") url.searchParams.append(key, item)
      }
      continue
    }
    url.searchParams.set(key, String(value))
  }
  return url
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

async function readProblem(response: Response): Promise<Partial<PoiskkinoProblem>> {
  try {
    const body: unknown = await response.json()
    if (!isRecord(body)) return {}
    return {
      code: typeof body.code === "string" ? body.code : undefined,
      detail: typeof body.detail === "string" ? body.detail : undefined,
    }
  } catch {
    return {}
  }
}

export async function requestPoiskkino<T>(
  path: string,
  query: PoiskkinoQueryParams = {},
): Promise<T> {
  const url = buildUrl(path, query)
  let response: Response

  try {
    response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch {
    throw new PoiskkinoApiError(
      0,
      "Не удалось подключиться к API каталога. Проверьте, что сервис poiskkino-api запущен.",
      "service_unavailable",
    )
  }

  if (!response.ok) {
    const problem = await readProblem(response)
    throw new PoiskkinoApiError(
      response.status,
      problem.detail || `API каталога ответил статусом ${response.status}`,
      problem.code,
    )
  }

  // The response shape is guaranteed by the API contract in ./types.ts.
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
  return (await response.json()) as T
}
