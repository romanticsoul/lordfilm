import type { Person } from "../model/types"

import { personDetailServerFn } from "./server-fns"

export function getPersonById(id: number): Promise<Person | null> {
  return personDetailServerFn({ data: { id } })
}
