import { offlineCropRecommendations } from '../offlineData';
import { Crop } from '../types';

const DB_NAME = 'smartKisanDB';
const DB_VERSION = 1;
// Object store for the latest AI results fetched while online.
const LATEST_RESULTS_STORE = 'latestResults';
// Object store for the pre-computed, rule-based offline dataset.
const OFFLINE_DATA_STORE = 'offlineData';

let db: IDBDatabase | null = null;

/**
 * Initializes the IndexedDB database and creates object stores if they don't exist.
 * This function is idempotent and safe to call multiple times.
 * @returns A promise that resolves with the database instance.
 */
const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    // If the database connection is already open, resolve it.
    if (db) {
      return resolve(db);
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('IndexedDB error:', request.error);
      reject('Error opening database.');
    };

    request.onsuccess = (event) => {
      db = (event.target as IDBOpenDBRequest).result;
      resolve(db);
    };

    // This event is only triggered for new databases or version changes.
    // It's where we define the database schema.
    request.onupgradeneeded = (event) => {
      const tempDb = (event.target as IDBOpenDBRequest).result;

      // 1. Create object store for the latest online results from the AI/LLM.
      // The `id` will be the feature id (e.g., 'crop-recommendation').
      if (!tempDb.objectStoreNames.contains(LATEST_RESULTS_STORE)) {
        tempDb.createObjectStore(LATEST_RESULTS_STORE, { keyPath: 'id' });
        console.log(`IndexedDB: Object store '${LATEST_RESULTS_STORE}' created.`);
      }

      // 2. Create object store for the pre-computed rule-based dataset.
      if (!tempDb.objectStoreNames.contains(OFFLINE_DATA_STORE)) {
        const store = tempDb.createObjectStore(OFFLINE_DATA_STORE, { keyPath: 'id' });
        console.log(`IndexedDB: Object store '${OFFLINE_DATA_STORE}' created.`);
        // Pre-populate the store with our static offline data.
        store.add({ id: 'crop-recommendation', data: offlineCropRecommendations });
        console.log(`IndexedDB: Pre-computed data for 'crop-recommendation' stored.`);
      }
    };
  });
};

/**
 * Saves the latest AI recommendation to IndexedDB. This overwrites any previous entry for the given feature.
 * @param featureId The ID of the feature (e.g., 'crop-recommendation').
 * @param data The data payload from the AI.
 */
export const saveLatestResult = async (featureId: string, data: any): Promise<void> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(LATEST_RESULTS_STORE, 'readwrite');
    const store = transaction.objectStore(LATEST_RESULTS_STORE);
    const request = store.put({ id: featureId, data }); // `put` will add or update.
    request.onsuccess = () => resolve();
    request.onerror = () => {
        console.error('Error saving latest result:', request.error);
        reject(request.error);
    };
  });
};

/**
 * Retrieves the latest saved AI recommendation from IndexedDB.
 * @param featureId The ID of the feature.
 * @returns The saved data or undefined if not found.
 */
export const getLatestResult = async <T>(featureId: string): Promise<T | undefined> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(LATEST_RESULTS_STORE, 'readonly');
    const store = transaction.objectStore(LATEST_RESULTS_STORE);
    const request = store.get(featureId);

    request.onsuccess = () => {
      resolve(request.result ? (request.result.data as T) : undefined);
    };
    request.onerror = () => {
        console.error('Error getting latest result:', request.error);
        reject(request.error);
    };
  });
};

/**
 * Retrieves a pre-computed offline recommendation from IndexedDB based on a key.
 * @param featureId The ID of the feature (e.g., 'crop-recommendation').
 * @param key The specific key to look up in the offline data (e.g., 'Loamy' soil type).
 * @returns The pre-computed recommendation or undefined.
 */
export const getOfflineRecommendation = async <T>(featureId: string, key: string): Promise<T | undefined> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(OFFLINE_DATA_STORE, 'readonly');
    const store = transaction.objectStore(OFFLINE_DATA_STORE);
    const request = store.get(featureId);
    
    request.onsuccess = () => {
      if (request.result && request.result.data && request.result.data[key]) {
        resolve(request.result.data[key] as T);
      } else {
        resolve(undefined); // No specific rule found for the key
      }
    };
    request.onerror = () => {
        console.error('Error getting offline recommendation:', request.error);
        reject(request.error);
    };
  });
};

// Initialize the database as soon as the app loads.
initDB();
