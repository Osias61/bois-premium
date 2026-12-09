import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartItem, Product } from "@/types";

const CART_STORAGE_KEY = "bois_premium_cart_v1";

export interface CartSelectionMeta {
  selectedOptionId?: string | null;
  selectedOptionLabel?: string | null;
  customPackCount?: number | null;
  unitPriceCentsOverride?: number | null;
  weightKg?: number | null;
}

export function getCartItemKey(item: Pick<CartItem, "id" | "product" | "selectedOptionId" | "customPackCount">): string {
  if (item.id) return item.id;
  if (item.customPackCount && item.customPackCount > 0) {
    return `${item.product.id}::custom-${item.customPackCount}`;
  }
  if (item.selectedOptionId) {
    return `${item.product.id}::${item.selectedOptionId}`;
  }
  return item.product.id;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  totalCents: number;
  addToCart: (product: Product, quantity?: number, selection?: CartSelectionMeta) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  removeItem: (cartItemId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      ...item,
      id: getCartItemKey(item),
    }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadStoredCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addToCart = useCallback(
    (product: Product, quantity = 1, selection?: CartSelectionMeta) => {
      const safeQty = Math.max(1, quantity);
      const itemId = getCartItemKey({
        product,
        selectedOptionId: selection?.selectedOptionId,
        customPackCount: selection?.customPackCount,
      });

      setItems((prev) => {
        const existing = prev.find((item) => getCartItemKey(item) === itemId);
        if (existing) {
          return prev.map((item) =>
            getCartItemKey(item) === itemId
              ? {
                  ...item,
                  id: itemId,
                  product,
                  selectedOptionId: selection?.selectedOptionId ?? item.selectedOptionId ?? null,
                  selectedOptionLabel:
                    selection?.selectedOptionLabel ?? item.selectedOptionLabel ?? null,
                  customPackCount: selection?.customPackCount ?? item.customPackCount ?? null,
                  unitPriceCentsOverride:
                    selection?.unitPriceCentsOverride ?? item.unitPriceCentsOverride ?? null,
                  weightKg: selection?.weightKg ?? item.weightKg ?? null,
                  quantity: Math.min(product.stock || 99, item.quantity + safeQty),
                }
              : item,
          );
        }
        return [
          ...prev,
          {
            id: itemId,
            product,
            selectedOptionId: selection?.selectedOptionId ?? null,
            selectedOptionLabel: selection?.selectedOptionLabel ?? null,
            customPackCount: selection?.customPackCount ?? null,
            unitPriceCentsOverride: selection?.unitPriceCentsOverride ?? null,
            weightKg: selection?.weightKg ?? null,
            quantity: Math.min(product.stock || 99, safeQty),
          },
        ];
      });
    },
    [],
  );

  const updateQuantity = useCallback((cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => getCartItemKey(item) !== cartItemId));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        getCartItemKey(item) === cartItemId
          ? {
              ...item,
              quantity: Math.min(item.product.stock || 99, quantity),
            }
          : item,
      ),
    );
  }, []);

  const removeItem = useCallback((cartItemId: string) => {
    setItems((prev) => prev.filter((item) => getCartItemKey(item) !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalCents = items.reduce(
      (sum, item) =>
        sum + (item.unitPriceCentsOverride ?? item.product.priceCents) * item.quantity,
      0,
    );
    return {
      items,
      totalCount,
      totalCents,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [items, addToCart, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart doit être utilisé dans CartProvider");
  }
  return ctx;
}
