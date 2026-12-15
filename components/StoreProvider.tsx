"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog";

export type CartItem = {
  product: CatalogProduct;
  quantity: number;
};

type AddToCartResult = {
  added: number;
  capped: boolean;
};

type SyncResult = {
  changed: boolean;
  messages: string[];
};

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  itemCount: number;
  subtotalEur: number;
  addToCart: (product: CatalogProduct, quantity?: number) => AddToCartResult;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getQuantity: (productId: string) => number;
  syncCartProducts: (freshProducts: CatalogProduct[]) => SyncResult;
};

type FavoritesContextValue = {
  favorites: CatalogProduct[];
  hydrated: boolean;
  favoriteCount: number;
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (product: CatalogProduct) => void;
  removeFavorite: (productId: string) => void;
};

const CART_STORAGE_KEY = "lumen_cart_v1";
const FAVORITES_STORAGE_KEY = "lumen_favorites_v1";

const CartContext = createContext<CartContextValue | null>(null);
const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

function normalizeCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, CartItem>();
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const product = (entry as CartItem).product;
    const qty = Number((entry as CartItem).quantity);
    if (!product || typeof product.id !== "string" || !Number.isFinite(qty) || qty <= 0) continue;
    const maxStock = Math.max(0, Number(product.stock) || 0);
    if (maxStock === 0) continue;
    const existing = byId.get(product.id);
    const mergedQty = Math.min(maxStock, (existing?.quantity ?? 0) + Math.floor(qty));
    if (mergedQty > 0) byId.set(product.id, { product, quantity: mergedQty });
  }
  return Array.from(byId.values());
}

function normalizeFavorites(raw: unknown): CatalogProduct[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, CatalogProduct>();
  for (const item of raw) {
    if (!item || typeof item !== "object" || typeof (item as CatalogProduct).id !== "string") continue;
    byId.set((item as CatalogProduct).id, item as CatalogProduct);
  }
  return Array.from(byId.values());
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<CatalogProduct[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCartItems(normalizeCartItems(readStorage<unknown>(CART_STORAGE_KEY, [])));
    setFavorites(normalizeFavorites(readStorage<unknown>(FAVORITES_STORAGE_KEY, [])));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeStorage(CART_STORAGE_KEY, cartItems);
  }, [cartItems, hydrated]);

  useEffect(() => {
    if (hydrated) writeStorage(FAVORITES_STORAGE_KEY, favorites);
  }, [favorites, hydrated]);

  const addToCart = useCallback((product: CatalogProduct, quantity = 1): AddToCartResult => {
    const stock = Math.max(0, Number(product.stock) || 0);
    const requested = Math.max(1, Math.floor(quantity));
    if (stock === 0) return { added: 0, capped: true };

    let result: AddToCartResult = { added: 0, capped: false };
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      const currentQty = existing?.quantity ?? 0;
      const nextQty = Math.min(stock, currentQty + requested);
      const added = nextQty - currentQty;
      result = { added, capped: currentQty + requested > stock };
      if (added === 0 && existing) {
        return prev.map((item) => (item.product.id === product.id ? { ...item, product } : item));
      }
      if (existing) {
        return prev.map((item) => (item.product.id === product.id ? { product, quantity: nextQty } : item));
      }
      return [...prev, { product, quantity: nextQty }];
    });
    return result;
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const target = Math.floor(quantity);
    setCartItems((prev) => {
      if (target <= 0) return prev.filter((item) => item.product.id !== productId);
      return prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const maxStock = Math.max(0, Number(item.product.stock) || 0);
          if (maxStock === 0) return null;
          return { ...item, quantity: Math.min(maxStock, target) };
        })
        .filter((item): item is CartItem => item !== null);
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const getQuantity = useCallback(
    (productId: string) => cartItems.find((item) => item.product.id === productId)?.quantity ?? 0,
    [cartItems],
  );

  const syncCartProducts = useCallback((freshProducts: CatalogProduct[]): SyncResult => {
    const byId = new Map(freshProducts.map((p) => [p.id, p]));
    const messages: string[] = [];
    let changed = false;

    setCartItems((prev) => {
      const next: CartItem[] = [];
      for (const item of prev) {
        const fresh = byId.get(item.product.id);
        if (!fresh) {
          changed = true;
          messages.push(`"${item.product.name}" is no longer available and was removed from your cart.`);
          continue;
        }
        if (fresh.stock <= 0) {
          changed = true;
          messages.push(`"${fresh.name}" is out of stock and was removed from your cart.`);
          continue;
        }
        if (fresh.price_eur !== item.product.price_eur) {
          changed = true;
          messages.push(`Price updated for "${fresh.name}" (€${item.product.price_eur} → €${fresh.price_eur}).`);
        }
        if (item.quantity > fresh.stock) {
          changed = true;
          messages.push(`Quantity for "${fresh.name}" adjusted to ${fresh.stock} (max available).`);
        }
        next.push({
          product: fresh,
          quantity: Math.min(item.quantity, fresh.stock),
        });
      }
      return next;
    });

    setFavorites((prev) =>
      prev.map((fav) => byId.get(fav.id) ?? fav),
    );

    return { changed, messages };
  }, []);

  const isFavorite = useCallback(
    (productId: string) => favorites.some((item) => item.id === productId),
    [favorites],
  );

  const toggleFavorite = useCallback((product: CatalogProduct) => {
    setFavorites((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      if (exists) return prev.filter((item) => item.id !== product.id);
      return [product, ...prev];
    });
  }, []);

  const removeFavorite = useCallback((productId: string) => {
    setFavorites((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  const itemCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const subtotalEur = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.product.price_eur * item.quantity, 0),
    [cartItems],
  );

  const cartValue = useMemo<CartContextValue>(
    () => ({
      items: cartItems,
      hydrated,
      itemCount,
      subtotalEur,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      getQuantity,
      syncCartProducts,
    }),
    [cartItems, hydrated, itemCount, subtotalEur, addToCart, updateQuantity, removeFromCart, clearCart, getQuantity, syncCartProducts],
  );

  const favoritesValue = useMemo<FavoritesContextValue>(
    () => ({
      favorites,
      hydrated,
      favoriteCount: favorites.length,
      isFavorite,
      toggleFavorite,
      removeFavorite,
    }),
    [favorites, hydrated, isFavorite, toggleFavorite, removeFavorite],
  );

  return (
    <CartContext.Provider value={cartValue}>
      <FavoritesContext.Provider value={favoritesValue}>
        {children}
      </FavoritesContext.Provider>
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within StoreProvider");
  return ctx;
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used within StoreProvider");
  return ctx;
}
