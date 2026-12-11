'use client';

import { create } from 'zustand';
import type { CreativeItem } from '@/features/campaigns/types/campaign.types';

export const STUDIO_ITEMS_STORAGE_KEY = 'media_ai_studio_items';

interface StudioItemsState {
  itemsByCampaign: Record<string, CreativeItem[]>;
  hydrated: boolean;
  hydrate: () => void;
  upsertItems: (campaignId: string, incoming: CreativeItem[]) => void;
  removeItem: (campaignId: string, itemId: string) => void;
  clearCampaign: (campaignId: string) => void;
  clearAll: () => void;
}

function persist(map: Record<string, CreativeItem[]>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STUDIO_ITEMS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage write errors
  }
}

export const useStudioItemsStore = create<StudioItemsState>((set, get) => ({
  itemsByCampaign: {},
  hydrated: false,

  hydrate: () => {
    if (get().hydrated || typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(STUDIO_ITEMS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, CreativeItem[]>;
        if (parsed && typeof parsed === 'object') {
          set({ itemsByCampaign: parsed, hydrated: true });
          return;
        }
      }
    } catch {
      // Ignore malformed storage
    }
    set({ hydrated: true });
  },

  upsertItems: (campaignId, incoming) => {
    if (!incoming.length) return;
    const current = get().itemsByCampaign[campaignId] ?? [];
    const byId = new Map<string, CreativeItem>();
    for (const item of current) {
      byId.set(item.id, item);
    }
    for (const item of incoming) {
      byId.set(item.id, item);
    }
    const nextMap = {
      ...get().itemsByCampaign,
      [campaignId]: Array.from(byId.values()),
    };
    persist(nextMap);
    set({ itemsByCampaign: nextMap });
  },

  removeItem: (campaignId, itemId) => {
    const current = get().itemsByCampaign[campaignId] ?? [];
    const nextMap = {
      ...get().itemsByCampaign,
      [campaignId]: current.filter((item) => item.id !== itemId),
    };
    persist(nextMap);
    set({ itemsByCampaign: nextMap });
  },

  clearCampaign: (campaignId) => {
    const nextMap = { ...get().itemsByCampaign };
    delete nextMap[campaignId];
    persist(nextMap);
    set({ itemsByCampaign: nextMap });
  },

  clearAll: () => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STUDIO_ITEMS_STORAGE_KEY);
      } catch {
        // Ignore storage removal errors
      }
    }
    set({ itemsByCampaign: {} });
  },
}));
