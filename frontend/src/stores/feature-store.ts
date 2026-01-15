"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface FeatureConfig {
  enabled: boolean
  sidebar: boolean
}

export type FeatureName =
  | "contacts"
  | "chats"
  | "calendar"
  | "tasks"
  | "business"
  | "ai_assistant"
  | "sos"
  | "dead_man_switch"

type Features = Record<FeatureName, FeatureConfig>

interface FeatureState {
  features: Features
}

interface FeatureActions {
  toggleFeature: (name: FeatureName) => void
  setFeatureEnabled: (name: FeatureName, enabled: boolean) => void
  setFeatureSidebar: (name: FeatureName, sidebar: boolean) => void
  isFeatureEnabled: (name: FeatureName) => boolean
  isFeatureInSidebar: (name: FeatureName) => boolean
  setFeatures: (features: Partial<Features>) => void
}

type FeatureStore = FeatureState & FeatureActions

const defaultFeatures: Features = {
  contacts: { enabled: true, sidebar: true },
  chats: { enabled: true, sidebar: true },
  calendar: { enabled: true, sidebar: true },
  tasks: { enabled: true, sidebar: true },
  business: { enabled: false, sidebar: true },
  ai_assistant: { enabled: true, sidebar: true },
  sos: { enabled: true, sidebar: false },
  dead_man_switch: { enabled: false, sidebar: false },
}

export const useFeatureStore = create<FeatureStore>()(
  persist(
    (set, get) => ({
      features: defaultFeatures,

      toggleFeature: (name) =>
        set((state) => ({
          features: {
            ...state.features,
            [name]: {
              ...state.features[name],
              enabled: !state.features[name].enabled,
            },
          },
        })),

      setFeatureEnabled: (name, enabled) =>
        set((state) => ({
          features: {
            ...state.features,
            [name]: { ...state.features[name], enabled },
          },
        })),

      setFeatureSidebar: (name, sidebar) =>
        set((state) => ({
          features: {
            ...state.features,
            [name]: { ...state.features[name], sidebar },
          },
        })),

      isFeatureEnabled: (name) => get().features[name]?.enabled ?? false,

      isFeatureInSidebar: (name) => {
        const feature = get().features[name]
        return feature?.enabled && feature?.sidebar
      },

      setFeatures: (newFeatures) =>
        set((state) => ({
          features: { ...state.features, ...newFeatures },
        })),
    }),
    {
      name: "feature-store",
    }
  )
)
