import { create } from "zustand";
import { uid } from "@/lib/utils";

export type ToastVariant = "success" | "error" | "info" | "warning";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface UIState {
  toasts: ToastMessage[];
  commandOpen: boolean;
  mobileNavOpen: boolean;
  addToast: (toast: Omit<ToastMessage, "id">) => string;
  removeToast: (id: string) => void;
  setCommandOpen: (open: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()((set, get) => ({
  toasts: [],
  commandOpen: false,
  mobileNavOpen: false,
  addToast: (input) => {
    const id = uid("toast");
    set((state) => ({ toasts: [...state.toasts, { ...input, id }] }));
    if (typeof window !== "undefined") {
      window.setTimeout(() => get().removeToast(id), 4500);
    }
    return id;
  },
  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }));
  },
  setCommandOpen: (commandOpen) => set({ commandOpen }),
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
}));

export const toast = {
  success: (title: string, description?: string) =>
    useUIStore.getState().addToast({ title, description, variant: "success" }),
  error: (title: string, description?: string) =>
    useUIStore.getState().addToast({ title, description, variant: "error" }),
  info: (title: string, description?: string) =>
    useUIStore.getState().addToast({ title, description, variant: "info" }),
  warning: (title: string, description?: string) =>
    useUIStore.getState().addToast({ title, description, variant: "warning" }),
};
