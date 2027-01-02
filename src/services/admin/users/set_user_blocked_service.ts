import { httpsCallable } from "firebase/functions"
import { functions } from "#lib/config/firebase"

export async function setUserBlockedService(userUid: string, blocked: boolean): Promise<void> {
  const call = httpsCallable<{ userUid: string; blocked: boolean }, { ok: boolean }>(
    functions,
    "setUserBlocked",
  )
  await call({ userUid, blocked })
}
