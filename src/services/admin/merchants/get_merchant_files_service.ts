import { getDownloadURL, ref } from "firebase/storage"
import { storage } from "#lib/config/firebase.ts"
import type { MerchantFileUrls, MerchantRow } from "#lib/types/merchant.ts"

const urlOf = async (path: string): Promise<string | null> => {
  if (!path) return null
  try {
    return await getDownloadURL(ref(storage, path))
  } catch {
    return null
  }
}

/** Liens de lecture des trois pièces (CNI recto, CNI verso, photo), réservés à l'admin. */
export async function getMerchantFilesService(
  merchant: Pick<MerchantRow, "idFrontPath" | "idBackPath" | "photoPath">,
): Promise<MerchantFileUrls> {
  const [idFront, idBack, photo] = await Promise.all([
    urlOf(merchant.idFrontPath),
    urlOf(merchant.idBackPath),
    urlOf(merchant.photoPath),
  ])
  return { idFront, idBack, photo }
}
