// ============================================================
// SAVOR OF BALTISTAN — Appwrite Live Inventory & Order Client
// ============================================================

const APPWRITE_CONFIG = {
  endpoint: window.__APPWRITE_ENDPOINT__ || 'https://cloud.appwrite.io/v1',
  projectId: window.__APPWRITE_PROJECT_ID__ || '',
  databaseId: window.__APPWRITE_DATABASE_ID__ || '',
  productsCollectionId: window.__APPWRITE_PRODUCTS_COLLECTION_ID__ || 'products',
  ordersCollectionId: window.__APPWRITE_ORDERS_COLLECTION_ID__ || 'orders',
  orderItemsCollectionId: window.__APPWRITE_ORDER_ITEMS_COLLECTION_ID__ || 'order_items'
};

function isAppwriteReady() {
  return Boolean(APPWRITE_CONFIG.projectId && APPWRITE_CONFIG.databaseId);
}

function appwriteHeaders() {
  return {
    'Content-Type': 'application/json',
    'X-Appwrite-Project': APPWRITE_CONFIG.projectId
  };
}

function generateDocId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID().replace(/-/g, '').slice(0, 20);
  }
  return 'sob_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Fetch all live products from Appwrite
async function fetchAppwriteProducts() {
  if (!isAppwriteReady()) {
    return null;
  }

  try {
    const url = `${APPWRITE_CONFIG.endpoint}/databases/${APPWRITE_CONFIG.databaseId}/collections/${APPWRITE_CONFIG.productsCollectionId}/documents`;
    const res = await fetch(url, {
      method: 'GET',
      headers: appwriteHeaders()
    });
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);
    const data = await res.json();
    const docs = Array.isArray(data.documents) ? data.documents : [];
    return docs.sort((a, b) => {
      const catCmp = String(a.category || '').localeCompare(String(b.category || ''));
      if (catCmp !== 0) return catCmp;
      return Number(a.price || 0) - Number(b.price || 0);
    });
  } catch (err) {
    console.warn('Could not fetch products from Appwrite directly:', err);
    return null;
  }
}

// Record an order in Appwrite
async function recordAppwriteOrder({
  customerName,
  customerContact,
  checkoutMethod,
  totalPrice,
  paymentStatus,
  orderStatus,
  items = []
}) {
  if (!isAppwriteReady()) {
    return null;
  }

  try {
    const orderPayload = {
      documentId: generateDocId(),
      data: {
        customer_name: customerName,
        customer_contact: customerContact,
        checkout_method: checkoutMethod,
        total_price: Number(totalPrice) || 0,
        payment_status: paymentStatus || (checkoutMethod === 'pay_now' ? 'paid' : 'pending'),
        order_status: orderStatus || 'processing'
      }
    };

    const orderUrl = `${APPWRITE_CONFIG.endpoint}/databases/${APPWRITE_CONFIG.databaseId}/collections/${APPWRITE_CONFIG.ordersCollectionId}/documents`;
    const orderRes = await fetch(orderUrl, {
      method: 'POST',
      headers: appwriteHeaders(),
      body: JSON.stringify(orderPayload)
    });

    if (!orderRes.ok) {
      console.warn('Failed to insert order into Appwrite:', await orderRes.text());
      return null;
    }

    const createdOrder = await orderRes.json();

    if (createdOrder && createdOrder.$id && items.length > 0) {
      const itemsUrl = `${APPWRITE_CONFIG.endpoint}/databases/${APPWRITE_CONFIG.databaseId}/collections/${APPWRITE_CONFIG.orderItemsCollectionId}/documents`;
      await Promise.all(
        items.map(it =>
          fetch(itemsUrl, {
            method: 'POST',
            headers: appwriteHeaders(),
            body: JSON.stringify({
              documentId: generateDocId(),
              data: {
                order_id: createdOrder.$id,
                product_id: it.productId || '',
                quantity: Number(it.quantity) || 1,
                price_at_purchase: Number(it.price) || 0
              }
            })
          })
        )
      );
    }

    return createdOrder;
  } catch (err) {
    console.warn('Error recording order in Appwrite:', err);
    return null;
  }
}

window.SavorAppwrite = {
  config: APPWRITE_CONFIG,
  isConfigured: isAppwriteReady,
  fetchProducts: fetchAppwriteProducts,
  recordOrder: recordAppwriteOrder
};
