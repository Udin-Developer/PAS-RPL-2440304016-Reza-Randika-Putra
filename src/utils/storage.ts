import { SEED_MUTATIONS, SEED_ORDERS, SEED_PRODUCTS, SEED_USERS } from '../data/seedData';
import { CartItem, Order, Product, StockMutation, User } from '../types';

const STORAGE_KEYS = {
  USERS: 'stokku_umkm_users_v1',
  PRODUCTS: 'stokku_umkm_products_v1',
  ORDERS: 'stokku_umkm_orders_v1',
  MUTATIONS: 'stokku_umkm_mutations_v1',
  SESSION: 'stokku_umkm_session_v1',
  CART: 'stokku_umkm_cart_v1',
} as const;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function initializeStorage(): {
  users: User[];
  products: Product[];
  orders: Order[];
  mutations: StockMutation[];
  sessionUserId: string | null;
  cart: CartItem[];
} {
  let users = safeParse<User[] | null>(localStorage.getItem(STORAGE_KEYS.USERS), null);
  if (!users || users.length === 0) {
    users = [...SEED_USERS];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }

  let products = safeParse<Product[] | null>(localStorage.getItem(STORAGE_KEYS.PRODUCTS), null);
  if (!products || products.length === 0) {
    products = [...SEED_PRODUCTS];
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }

  let orders = safeParse<Order[] | null>(localStorage.getItem(STORAGE_KEYS.ORDERS), null);
  if (!orders) {
    orders = [...SEED_ORDERS];
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }

  let mutations = safeParse<StockMutation[] | null>(
    localStorage.getItem(STORAGE_KEYS.MUTATIONS),
    null
  );
  if (!mutations) {
    mutations = [...SEED_MUTATIONS];
    localStorage.setItem(STORAGE_KEYS.MUTATIONS, JSON.stringify(mutations));
  }

  const sessionUserId = localStorage.getItem(STORAGE_KEYS.SESSION);
  const cart = safeParse<CartItem[]>(localStorage.getItem(STORAGE_KEYS.CART), []);

  return { users, products, orders, mutations, sessionUserId, cart };
}

export function saveUsers(users: User[]): void {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

export function saveProducts(products: Product[]): void {
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

export function saveOrders(orders: Order[]): void {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
}

export function saveMutations(mutations: StockMutation[]): void {
  localStorage.setItem(STORAGE_KEYS.MUTATIONS, JSON.stringify(mutations));
}

export function saveSessionUserId(userId: string | null): void {
  if (userId) {
    localStorage.setItem(STORAGE_KEYS.SESSION, userId);
  } else {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }
}

export function saveCart(cart: CartItem[]): void {
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
}

export function resetAllStorageData(): {
  users: User[];
  products: Product[];
  orders: Order[];
  mutations: StockMutation[];
} {
  const users = [...SEED_USERS];
  const products = [...SEED_PRODUCTS];
  const orders = [...SEED_ORDERS];
  const mutations = [...SEED_MUTATIONS];

  saveUsers(users);
  saveProducts(products);
  saveOrders(orders);
  saveMutations(mutations);
  saveCart([]);

  return { users, products, orders, mutations };
}
