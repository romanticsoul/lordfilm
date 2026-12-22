import type { MediaPlayerContext } from "../../model/types"

export type PlayerProvider = {
  id: string
  name: string
  resolve(context: MediaPlayerContext): string[] | Promise<string[]>
}
