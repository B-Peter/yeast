// IndexedDB: a small key-value store for the journey and a blob store for
// check-in photos. Nothing here ever leaves the phone.

const DB_NAME = "kovi";
const KV = "kv";
const PHOTOS = "photos";

let dbPromise: Promise<IDBDatabase> | undefined;

function openDb(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(KV);
      req.result.createObjectStore(PHOTOS);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function run<T>(
  store: string,
  mode: IDBTransactionMode,
  fn: (s: IDBObjectStore) => IDBRequest,
): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const req = fn(tx.objectStore(store));
    tx.oncomplete = () => resolve(req.result as T);
    tx.onerror = () => reject(tx.error);
  });
}

export const get = <T>(key: string) => run<T | undefined>(KV, "readonly", (s) => s.get(key));
export const set = (key: string, value: unknown) => run<void>(KV, "readwrite", (s) => s.put(value, key));
export const remove = (key: string) => run<void>(KV, "readwrite", (s) => s.delete(key));

export const getPhoto = (id: string) => run<Blob | undefined>(PHOTOS, "readonly", (s) => s.get(id));
export const putPhoto = (id: string, blob: Blob) => run<void>(PHOTOS, "readwrite", (s) => s.put(blob, id));
export const clearPhotos = () => run<void>(PHOTOS, "readwrite", (s) => s.clear());

/** Ask the browser not to evict our data under storage pressure (iOS). */
export async function requestPersistence(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}

/** Shrinks a camera photo to a small JPEG so a week of photos stays light. */
export async function shrinkPhoto(file: Blob, max = 720): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("photo"))), "image/jpeg", 0.8),
  );
}
