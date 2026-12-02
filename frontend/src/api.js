
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  let data;
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

export const api = {
  // PRODUCTS
  getProducts: () => request("/products"),
  addProduct: (product) =>
    request("/products", {
      method: "POST",
      body: JSON.stringify(product),
    }),
  updateProduct: (id, product) =>
    request(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(product),
    }),
  deactivateProduct: (id) =>
    request(`/products/${id}/deactivate`, { method: "PATCH" }),

  // VENDORS
  getVendors: () => request("/vendors"),
  addVendor: (vendor) =>
    request("/vendors", {
      method: "POST",
      body: JSON.stringify(vendor),
    }),
  updateVendor: (id, vendor) =>
    request(`/vendors/${id}`, {
      method: "PUT",
      body: JSON.stringify(vendor),
    }),
  deactivateVendor: (id) =>
    request(`/vendors/${id}/deactivate`, { method: "PATCH" }),

  // INVENTORY / ROLLS
  getRolls: (filters = "") => request(`/rolls${filters}`),
  receiveStock: (stock) =>
    request("/rolls/receipt", {
      method: "POST",
      body: JSON.stringify(stock),
    }),
  cutTape: (cut) =>
    request("/rolls/cut", {
      method: "POST",
      body: JSON.stringify(cut),
    }),
  markRollDamaged: (data) =>
    request("/rolls/damage", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // STOCK HISTORY
  getTransactions: () => request("/transactions"),

  // DASHBOARD
  getDashboard: () => request("/dashboard"),
};
