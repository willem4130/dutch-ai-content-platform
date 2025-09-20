import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  CATEGORY_PROMPTS_CONFIG,
  PROMPT_STATISTICS,
  TECHNICAL_CONFIG
} from "@/lib/prompts-config"
import {
  BarChart3,
  Hash,
  Layers,
  Globe,
  Cpu,
  Calendar
} from "lucide-react"

interface PromptsOverviewProps {
  searchQuery: string
}

export function PromptsOverview({ searchQuery }: PromptsOverviewProps) {
  const categories = Object.entries(CATEGORY_PROMPTS_CONFIG)
    .filter(([_, config]) =>
      searchQuery === "" ||
      config.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      config.description.toLowerCase().includes(searchQuery.toLowerCase())
    )

  return (
    <div className="space-y-ds-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-ds-4">
        <Card>
          <CardHeader className="pb-ds-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Layers className="h-4 w-4" />
              Categorieën
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{PROMPT_STATISTICS.totalCategories}</div>
            <p className="text-xs text-muted-foreground">Actief</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-ds-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Hash className="h-4 w-4" />
              Key Points
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{PROMPT_STATISTICS.totalKeyPoints}</div>
            <p className="text-xs text-muted-foreground">Totaal</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-ds-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Cpu className="h-4 w-4" />
              AI Model
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{TECHNICAL_CONFIG.model}</div>
            <p className="text-xs text-muted-foreground">OpenAI</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-ds-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Temperature
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{TECHNICAL_CONFIG.temperature}</div>
            <p className="text-xs text-muted-foreground">Creativiteit</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-ds-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Globe className="h-4 w-4" />
              Taal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">NL</div>
            <p className="text-xs text-muted-foreground">Nederlands</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-ds-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Tokens
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{TECHNICAL_CONFIG.maxTokens}</div>
            <p className="text-xs text-muted-foreground">Max</p>
          </CardContent>
        </Card>
      </div>

      {/* Category Grid */}
      <div>
        <h2 className="font-heading text-2xl font-semibold mb-ds-4">Content Categorieën</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-ds-4">
          {categories.map(([key, config]) => (
            <Card
              key={key}
              className="hover:shadow-lg transition-shadow cursor-pointer"
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="text-3xl mb-ds-2">{config.icon}</div>
                  <Badge variant="secondary" className="text-xs">
                    {config.keyPoints.length} points
                  </Badge>
                </div>
                <CardTitle className="text-lg">{config.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-ds-3">
                  {config.description}
                </p>
                <div className="space-y-ds-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {config.tone}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Focus: {config.focus}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Platform Informatie</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-ds-4 text-sm">
            <div>
              <span className="font-medium">Model:</span> {PROMPT_STATISTICS.aiModel}
            </div>
            <div>
              <span className="font-medium">Platform:</span> goeduitje.nl
            </div>
            <div>
              <span className="font-medium">Content Type:</span> Blog Posts
            </div>
            <div>
              <span className="font-medium">Gemiddelde prompt lengte:</span> {PROMPT_STATISTICS.averagePromptLength} woorden
            </div>
            <div>
              <span className="font-medium">Response format:</span> {TECHNICAL_CONFIG.responseFormat}
            </div>
            <div>
              <span className="font-medium">Laatst bijgewerkt:</span> {new Date(PROMPT_STATISTICS.lastUpdated).toLocaleDateString("nl-NL")}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}