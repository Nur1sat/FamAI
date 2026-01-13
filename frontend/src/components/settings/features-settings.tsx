'use client'

import { Sparkles, Briefcase, Zap, Shield } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { FeatureToggle } from '@/types/settings'

const CATEGORY_CONFIG = {
  core: { label: 'Основные', icon: Shield, color: 'text-blue-500' },
  ai: { label: 'AI', icon: Sparkles, color: 'text-purple-500' },
  business: { label: 'Бизнес', icon: Briefcase, color: 'text-green-500' },
  experimental: { label: 'Экспериментальные', icon: Zap, color: 'text-yellow-500' },
}

interface FeaturesSettingsProps {
  features: FeatureToggle[]
  onToggle: (featureId: string) => void
  className?: string
}

export function FeaturesSettings({
  features,
  onToggle,
  className,
}: FeaturesSettingsProps) {
  // Group by category
  const groupedFeatures = features.reduce(
    (acc, feature) => {
      if (!acc[feature.category]) {
        acc[feature.category] = []
      }
      acc[feature.category].push(feature)
      return acc
    },
    {} as Record<string, FeatureToggle[]>
  )

  return (
    <div className={cn('space-y-4', className)}>
      {Object.entries(groupedFeatures).map(([category, categoryFeatures]) => {
        const config = CATEGORY_CONFIG[category as keyof typeof CATEGORY_CONFIG]
        const Icon = config?.icon || Shield

        return (
          <Card key={category}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Icon className={cn('h-5 w-5', config?.color)} />
                {config?.label || category}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {categoryFeatures.map((feature) => (
                <div
                  key={feature.id}
                  className="flex items-center justify-between"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{feature.name}</span>
                      {feature.category === 'experimental' && (
                        <Badge variant="secondary" className="text-xs">
                          Beta
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                  <Switch
                    checked={feature.enabled}
                    onCheckedChange={() => onToggle(feature.id)}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
