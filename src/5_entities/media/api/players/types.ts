import type { MediaPlayerContext, MediaPlayerEmbed } from "../../model/types"

export type MediaPlayerSource =
  { kind: "iframe"; url: string } | { kind: "embed"; embed: MediaPlayerEmbed }

export type PlayerProvider = {
  id: string
  name: string
  resolve(context: MediaPlayerContext): MediaPlayerSource[] | Promise<MediaPlayerSource[]>
}
