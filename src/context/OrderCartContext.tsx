import { createContext, useContext, useState, type ReactNode } from 'react';
import type { EquipmentProduct } from '../data/companyData';
import { soundEngine } from '../utils/soundEngine';

export interface CartItem {
  product: EquipmentProduct;
  quantity: number;
}

export interface CalculatedSystemSpec {
  recommendedKw: number;
  connectedWatts: number;
  panelCount: number;
  batteryKwh: number;
  sourceLabel: string;
}

interface OrderCartContextValue {
  items: CartItem[];
  addItem: (product: EquipmentProduct, qty?: number) => void;
  updateQty: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalPkr: number;
  calculatedSpec: CalculatedSystemSpec | null;
  setCalculatedSpec: (spec: CalculatedSystemSpec | null) => void;
}

const OrderCartContext = createContext<OrderCartContextValue | undefined>(undefined);

export function OrderCartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [calculatedSpec, setCalculatedSpec] = useState<CalculatedSystemSpec | null>(null);

  const addItem = (product: EquipmentProduct, qty: number = 1) => {
    soundEngine.playKeyClick(3);
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { product, quantity: qty }];
    });
  };

  const updateQty = (productId: string, qty: number) => {
    soundEngine.playKeyClick(qty);
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity: qty } : i))
    );
  };

  const removeItem = (productId: string) => {
    soundEngine.playToggleClick(false);
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPkr = items.reduce((sum, item) => sum + item.product.pricePkr * item.quantity, 0);

  return (
    <OrderCartContext.Provider
      value={{
        items,
        addItem,
        updateQty,
        removeItem,
        clearCart,
        totalItems,
        totalPkr,
        calculatedSpec,
        setCalculatedSpec,
      }}
    >
      {children}
    </OrderCartContext.Provider>
  );
}

export function useOrderCart() {
  const ctx = useContext(OrderCartContext);
  if (!ctx) {
    throw new Error('useOrderCart must be used within OrderCartProvider');
  }
  return ctx;
}
