'use client'

import { useState, useCallback } from 'react'
import type {
  UserSettings,
  FeatureToggle,
  SOSSettings,
  DeadManSwitch,
} from '@/types/settings'

// TODO: Заменить на реальные API вызовы с React Query когда будет backend

const DEMO_SETTINGS: UserSettings = {
  language: 'ru',
  timezone: 'Asia/Almaty',
  theme: 'system',
  digest_time: '09:00',
  notifications: {
    push_enabled: true,
    email_enabled: true,
    sms_enabled: false,
    digest_enabled: true,
  },
}

const DEMO_FEATURES: FeatureToggle[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp интеграция',
    description: 'Синхронизация сообщений с WhatsApp',
    enabled: true,
    category: 'core',
  },
  {
    id: 'ai_replies',
    name: 'AI ответы',
    description: 'Автоматические ответы с помощью AI',
    enabled: true,
    category: 'ai',
  },
  {
    id: 'ai_analysis',
    name: 'AI анализ контактов',
    description: 'Анализ переписки и рекомендации',
    enabled: true,
    category: 'ai',
  },
  {
    id: 'business_mode',
    name: 'Бизнес режим',
    description: 'Управление услугами и заказами',
    enabled: false,
    category: 'business',
  },
  {
    id: 'sos_detection',
    name: 'SOS детектор',
    description: 'Обнаружение экстренных ситуаций',
    enabled: true,
    category: 'core',
  },
  {
    id: 'voice_calls',
    name: 'Голосовые звонки',
    description: 'Интеграция со Zvonok API',
    enabled: false,
    category: 'experimental',
  },
]

const DEMO_SOS: SOSSettings = {
  enabled: true,
  code_word: 'красный',
  contacts: [
    {
      contact_id: 'c1',
      name: 'Мама',
      phone: '+7 777 111 2222',
      notify_sms: true,
      notify_call: true,
    },
  ],
  actions: [
    { type: 'sms', enabled: true },
    { type: 'call', enabled: true },
    { type: 'location', enabled: true },
  ],
}

const DEMO_DMS: DeadManSwitch = {
  enabled: false,
  days_inactive: 30,
  contacts: [],
  message:
    'Это автоматическое сообщение. Если вы получили его, возможно со мной что-то случилось. Пожалуйста, свяжитесь со мной или моими близкими.',
  last_activity: new Date().toISOString(),
}

export function useSettings() {
  const [settings, setSettings] = useState<UserSettings>(DEMO_SETTINGS)
  const [isLoading, setIsLoading] = useState(false)

  const updateSettings = useCallback(async (data: Partial<UserSettings>) => {
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 300))
    setSettings((prev) => ({ ...prev, ...data }))
    setIsLoading(false)
  }, [])

  return { settings, updateSettings, isLoading }
}

export function useFeatures() {
  const [features, setFeatures] = useState<FeatureToggle[]>(DEMO_FEATURES)
  const [isLoading, setIsLoading] = useState(false)

  const toggleFeature = useCallback(async (featureId: string) => {
    setFeatures((prev) =>
      prev.map((f) =>
        f.id === featureId ? { ...f, enabled: !f.enabled } : f
      )
    )
  }, [])

  return { features, toggleFeature, isLoading }
}

export function useSOSSettings() {
  const [sosSettings, setSOSSettings] = useState<SOSSettings>(DEMO_SOS)
  const [isLoading, setIsLoading] = useState(false)

  const updateSOSSettings = useCallback(async (data: Partial<SOSSettings>) => {
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 300))
    setSOSSettings((prev) => ({ ...prev, ...data }))
    setIsLoading(false)
  }, [])

  return { sosSettings, updateSOSSettings, isLoading }
}

export function useDeadManSwitch() {
  const [dmsSettings, setDMSSettings] = useState<DeadManSwitch>(DEMO_DMS)
  const [isLoading, setIsLoading] = useState(false)

  const updateDMSSettings = useCallback(async (data: Partial<DeadManSwitch>) => {
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 300))
    setDMSSettings((prev) => ({ ...prev, ...data }))
    setIsLoading(false)
  }, [])

  return { dmsSettings, updateDMSSettings, isLoading }
}
