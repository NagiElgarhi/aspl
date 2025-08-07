import { INITIAL_ITEMS } from './constants';
import type { FileSystemItem } from './types';

const BASE_DB_NAME = 'aiProjectExplorerDB';
const STORE_NAME = 'fileSystemItems';
const DB_VERSION = 1;

let db: IDBDatabase | null = null;
let currentDbName: string | null = null;

const getDbName = (userId: string) => `${BASE_DB_NAME}_${userId}`;

// Helper to promisify IDBRequest
function promisifyRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export const closeDB = () => {
    if (db) {
        db.close();
        db = null;
        currentDbName = null;
    }
};

export const initDB = (userId: string): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const dbName = getDbName(userId);

    // If DB is already open for the correct user, resolve it.
    if (db && currentDbName === dbName) {
        return resolve(db);
    }
    
    // If a different DB is open, close it first.
    if (db) {
        closeDB();
    }
    
    currentDbName = dbName;
    const request = indexedDB.open(dbName, DB_VERSION);

    request.onerror = (event) => {
      console.error('Database error:', request.error);
      reject('Error opening database');
    };

    request.onupgradeneeded = (event) => {
      const dbInstance = (event.target as IDBOpenDBRequest).result;
      if (!dbInstance.objectStoreNames.contains(STORE_NAME)) {
        dbInstance.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = (event) => {
      db = (event.target as IDBOpenDBRequest).result;
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const countRequest = store.count();

      countRequest.onsuccess = () => {
        if (countRequest.result === 0) {
          // Populate with initial data if empty
          const writeTransaction = db!.transaction(STORE_NAME, 'readwrite');
          const writeStore = writeTransaction.objectStore(STORE_NAME);
          Object.values(INITIAL_ITEMS).forEach(item => {
            writeStore.put(item);
          });
          writeTransaction.oncomplete = () => resolve(db!);
          writeTransaction.onerror = () => reject('Error populating database');
        } else {
          resolve(db!);
        }
      };
      countRequest.onerror = () => reject('Error counting items in database');
    };
  });
};

export const getAllItems = async (userId: string): Promise<Record<string, FileSystemItem>> => {
  if (!db || currentDbName !== getDbName(userId)) {
      await initDB(userId);
  }
  const transaction = db!.transaction(STORE_NAME, 'readonly');
  const store = transaction.objectStore(STORE_NAME);
  const allRecords = await promisifyRequest(store.getAll());
  
  const itemsRecord: Record<string, FileSystemItem> = {};
  for (const record of allRecords) {
    itemsRecord[record.id] = record;
  }
  return itemsRecord;
};

export const updateItems = (itemsToUpdate: FileSystemItem[], userId: string): Promise<void> => {
    return new Promise(async (resolve, reject) => {
        if (!db || currentDbName !== getDbName(userId)) {
            try {
                await initDB(userId);
            } catch (error) {
                return reject(error);
            }
        }
        const transaction = db!.transaction(STORE_NAME, 'readwrite');
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);

        const store = transaction.objectStore(STORE_NAME);
        for (const item of itemsToUpdate) {
            store.put(item);
        }
    });
};

export const deleteItems = (itemIds: string[], userId: string): Promise<void> => {
    return new Promise(async (resolve, reject) => {
        if (!db || currentDbName !== getDbName(userId)) {
            try {
                await initDB(userId);
            } catch (error) {
                return reject(error);
            }
        }
        const transaction = db!.transaction(STORE_NAME, 'readwrite');
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);

        const store = transaction.objectStore(STORE_NAME);
        for (const id of itemIds) {
            store.delete(id);
        }
    });
};
