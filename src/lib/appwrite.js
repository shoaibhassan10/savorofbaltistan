import { Client, Databases, ID, Query } from 'appwrite';

const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1';
const projectId = import.meta.env.VITE_APPWRITE_PROJECT_ID || '';

export const APPWRITE_CONFIG = {
  endpoint,
  projectId,
  databaseId: import.meta.env.VITE_APPWRITE_DATABASE_ID || '',
  productsCollectionId: import.meta.env.VITE_APPWRITE_PRODUCTS_COLLECTION_ID || 'products',
  ordersCollectionId: import.meta.env.VITE_APPWRITE_ORDERS_COLLECTION_ID || 'orders',
  orderItemsCollectionId: import.meta.env.VITE_APPWRITE_ORDER_ITEMS_COLLECTION_ID || 'order_items'
};

export function isAppwriteConfigured() {
  return Boolean(APPWRITE_CONFIG.projectId && APPWRITE_CONFIG.databaseId);
}

const client = new Client();
if (APPWRITE_CONFIG.endpoint && APPWRITE_CONFIG.projectId) {
  client.setEndpoint(APPWRITE_CONFIG.endpoint).setProject(APPWRITE_CONFIG.projectId);
}

export const databases = new Databases(client);
export { client, ID, Query };
