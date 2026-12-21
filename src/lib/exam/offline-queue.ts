import type { OptionKey } from "./types";

export type QueuedAnswer = {
  id: string;
  attemptId: string;
  questionId: string;
  option: OptionKey | null;
  clientSeq: number;
  createdAt: number;
};

const DB_NAME = "uniprep-exam";
const STORE = "answer-queue";
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available in this browser."));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB open failed."));
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => IDBRequest<T> | void,
): Promise<T | void> {
  const db = await openDb();
  return new Promise<T | void>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const store = tx.objectStore(STORE);
    const request = work(store);
    tx.oncomplete = () => {
      if (request) resolve(request.result as T);
      else resolve();
      db.close();
    };
    tx.onerror = () => reject(tx.error ?? new Error("Queue write failed."));
    tx.onabort = () => reject(tx.error ?? new Error("Queue write aborted."));
  });
}

export async function putQueuedAnswer(item: QueuedAnswer): Promise<void> {
  await withStore("readwrite", (store) => {
    store.put(item);
  });
}

export async function deleteQueuedAnswer(id: string): Promise<void> {
  await withStore("readwrite", (store) => {
    store.delete(id);
  });
}

export async function allQueuedAnswers(): Promise<QueuedAnswer[]> {
  const result = await withStore<QueuedAnswer[]>("readonly", (store) =>
    store.getAll() as IDBRequest<QueuedAnswer[]>,
  );
  return (result as QueuedAnswer[] | undefined) ?? [];
}

export function backoffMs(attempt: number): number {
  const base = Math.min(30_000, 1_000 * 2 ** attempt);
  return base + Math.floor(Math.random() * 500);
}
