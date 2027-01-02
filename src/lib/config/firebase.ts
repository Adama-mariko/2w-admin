import { getApps, initializeApp } from "firebase/app"
import { connectAuthEmulator, getAuth } from "firebase/auth"
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore"
import { connectFunctionsEmulator, getFunctions } from "firebase/functions"
import { connectStorageEmulator, getStorage } from "firebase/storage"
import { env } from "./env"

const app =
  getApps()[0] ??
  initializeApp({
    apiKey: env.apiKey || "missing-config",
    authDomain: env.authDomain,
    projectId: env.projectId || "missing-config",
    storageBucket: env.storageBucket,
    appId: env.appId,
  })

export const auth = getAuth(app)
export const firestore = getFirestore(app)
export const functions = getFunctions(app, env.functionsRegion)
export const storage = getStorage(app)

if (env.useEmulators && !(globalThis as { __2wEmulators?: boolean }).__2wEmulators) {
  ;(globalThis as { __2wEmulators?: boolean }).__2wEmulators = true
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true })
  connectFirestoreEmulator(firestore, "127.0.0.1", 8080)
  connectFunctionsEmulator(functions, "127.0.0.1", 5001)
  connectStorageEmulator(storage, "127.0.0.1", 9199)
}
