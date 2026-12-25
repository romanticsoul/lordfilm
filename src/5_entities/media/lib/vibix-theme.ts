// Дизайн 1 Vibix использует тёмный текст в выпадающих списках и чипах,
// поэтому их подложки делаем светлыми и читаемыми:
// color1/color4 — фирменный лайм #AEF512 (primary), color2/color5 — тёмный
// текст/иконка #0C1503 (primary-foreground), color3 — светлый sage #E4EBDD.
export const VIBIX_PLAYER_THEME = {
  design: "1",
  colors: {
    color1: "#AEF512",
    color2: "#0C1503",
    color3: "#E4EBDD",
    color4: "#D6EA9A",
    color5: "#0C1503",
  },
} as const
