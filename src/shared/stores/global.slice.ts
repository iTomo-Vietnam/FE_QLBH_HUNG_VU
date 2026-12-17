import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { FormatData } from "@/shared/interfaces/format";
import { PermissionStructure } from "@/shared/constants/permission";
import { Filter, ThemeMode } from "@/shared/interfaces/common";
import { UserInfo } from "../interfaces/auth";
import { Store } from "@/shared/base/entity";
import { ensureClientCacheVersion } from "../utils/clientCache.util";

ensureClientCacheVersion();

export interface GlobalState {
  horizontal: boolean;
  collapsed: boolean;
  isMobile: boolean;
  drawerOpen: boolean;
  drawerOpenKey: string | null;
  info: UserInfo | null;
  format: FormatData | null;
  permissions: PermissionStructure | null;
  totalUnread: number;
  customTitle: string | null;
  themeMode: ThemeMode;
  filter: Filter;
  currentStore?: Store | null;
}

const getDefaultTheme = (): ThemeMode => {
  const saved = localStorage.getItem("themeMode") as ThemeMode | null;
  if (saved) return saved;

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const getDefaultCollapsed = (): boolean => {
  const saved = localStorage.getItem("collapsed");
  if (saved) return saved === "true";

  return false;
};

export const getInitialCurrentStore = (): Store | undefined => {
  const saved = sessionStorage.getItem("currentStore");
  if (saved) {
    try {
      return JSON.parse(saved) as Store;
    } catch (error) {
      console.error("Failed to parse currentStore from localStorage:", error);
      return undefined;
    }
  }
};

const initialState: GlobalState = {
  // horizontal: localStorage.getItem("layout") !== "vertical",
  horizontal: false,
  collapsed: getDefaultCollapsed(),
  isMobile:
    typeof navigator !== "undefined" ? /Mobi|Android|iPhone/i.test(navigator.userAgent) : false,
  drawerOpen: false,
  drawerOpenKey: null,
  info: null,
  format: null,
  permissions: null,
  totalUnread: 0,
  customTitle: null,
  // themeMode: getDefaultTheme(),
  themeMode: "light",
  filter: {},
  currentStore: getInitialCurrentStore(),
};

const clientSlice = createSlice({
  name: "client",
  initialState,
  reducers: {
    clearState: (state) => {
      state.info = null;
      state.permissions = null;
      state.currentStore = null;
      state.totalUnread = 0;
      state.customTitle = null;
      state.filter = {};
      state.drawerOpenKey = null;
    },

    setHorizontal: (state, action: PayloadAction<boolean>) => {
      state.horizontal = action.payload;
      localStorage.setItem("layout", action.payload ? "horizontal" : "vertical");
    },
    setCollapsed: (state, action: PayloadAction<boolean>) => {
      state.collapsed = action.payload;
      localStorage.setItem("collapsed", action.payload ? "true" : "false");
    },
    setIsMobile: (state, action: PayloadAction<boolean>) => {
      state.isMobile = action.payload;
    },
    setDrawerOpen: (state, action: PayloadAction<boolean>) => {
      state.drawerOpen = action.payload;
    },
    setDrawerOpenKey: (state, action: PayloadAction<string>) => {
      state.drawerOpenKey = action.payload;
    },
    clearDrawerOpenKey: (state, action: PayloadAction<string>) => {
      if (state.drawerOpenKey === action.payload) state.drawerOpenKey = null;
    },
    setInfo: (state, action: PayloadAction<UserInfo | null | undefined>) => {
      state.info = action.payload || null;
      state.permissions = action.payload?.permissions || null;
      state.currentStore = action.payload?.currentStore || null;
      if (action.payload?.currentStore) {
        sessionStorage.setItem("currentStore", JSON.stringify(action.payload.currentStore));
      }
    },
    setFormat: (state, action: PayloadAction<FormatData>) => {
      state.format = action.payload;
    },
    setPermissions: (state, action: PayloadAction<PermissionStructure | null>) => {
      state.permissions = action.payload;
    },
    setTotalUnread: (state, action: PayloadAction<number>) => {
      state.totalUnread = action.payload;
    },
    setCustomTitle: (state, action: PayloadAction<string | null>) => {
      state.customTitle = action.payload;
    },
    setThemeMode: (state, action: PayloadAction<ThemeMode>) => {
      state.themeMode = action.payload;
      localStorage.setItem("themeMode", action.payload);
    },
    setFilter: (state, action: PayloadAction<Filter>) => {
      state.filter = action.payload;
    },
    setCurrentStore: (state, action: PayloadAction<Store | null | undefined>) => {
      state.currentStore = action.payload;
    },
  },
});

export const {
  clearState,
  setHorizontal,
  setCollapsed,
  setIsMobile,
  setDrawerOpen,
  setDrawerOpenKey,
  clearDrawerOpenKey,
  setInfo,
  setFormat,
  setPermissions,
  setTotalUnread,
  setCustomTitle,
  setThemeMode,
  setFilter,
  setCurrentStore,
} = clientSlice.actions;

export default clientSlice.reducer;
