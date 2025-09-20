"use client"

import React, { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CategoryPromptsSection } from "@/components/prompts/CategoryPromptsSection"
import { TechnicalConfigSection } from "@/components/prompts/TechnicalConfigSection"
import { WritingInstructionsSection } from "@/components/prompts/WritingInstructionsSection"
import { PromptsOverview } from "@/components/prompts/PromptsOverview"
import { AgentSelector, AgentInfo } from "@/components/prompts/AgentSelector"
import { AgentProvider } from "@/lib/contexts/AgentContext"
import { Input } from "@/components/ui/input"
import { Search, FileCode2, Settings, BookOpen, LayoutGrid } from "lucide-react"

function PromptsPageContent() {
  const [searchQuery, setSearchQuery] = useState("")

  return (
    <div className="container mx-auto px-ds-4 py-ds-6">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-ds-8">
          <h1 className="font-heading text-4xl font-semibold text-foreground mb-ds-2">
            AI System Prompts & Instructies
          </h1>
          <p className="font-body text-lg text-muted-foreground">
            Complete documentatie van alle AI prompts, schrijfinstructies en technische configuraties
            die gebruikt worden voor content generatie.
          </p>
        </div>

        {/* Agent Selection & Search */}
        <div className="mb-ds-6 space-y-ds-4">
          {/* Agent Selector */}
          <div>
            <h2 className="text-lg font-semibold mb-ds-3">AI Agent Selection</h2>
            <AgentSelector />
            <div className="mt-ds-2">
              <AgentInfo />
            </div>
          </div>

          {/* Search Bar */}
          <div>
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Zoek in prompts en instructies..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Tabs Navigation */}
        <Tabs defaultValue="overview" className="space-y-ds-6">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5 h-auto">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <LayoutGrid className="h-4 w-4" />
              <span className="hidden sm:inline">Overzicht</span>
            </TabsTrigger>
            <TabsTrigger value="prompts" className="flex items-center gap-2">
              <FileCode2 className="h-4 w-4" />
              <span className="hidden sm:inline">Prompts</span>
            </TabsTrigger>
            <TabsTrigger value="instructions" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Instructies</span>
            </TabsTrigger>
            <TabsTrigger value="technical" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Technisch</span>
            </TabsTrigger>
            <TabsTrigger value="api" className="flex items-center gap-2">
              <FileCode2 className="h-4 w-4" />
              <span className="hidden sm:inline">API Docs</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-ds-6">
            <PromptsOverview searchQuery={searchQuery} />
          </TabsContent>

          <TabsContent value="prompts" className="space-y-ds-6">
            <CategoryPromptsSection searchQuery={searchQuery} />
          </TabsContent>

          <TabsContent value="instructions" className="space-y-ds-6">
            <WritingInstructionsSection searchQuery={searchQuery} />
          </TabsContent>

          <TabsContent value="technical" className="space-y-ds-6">
            <TechnicalConfigSection />
          </TabsContent>

          <TabsContent value="api" className="space-y-ds-6">
            <div className="rounded-lg border bg-card p-ds-6">
              <h2 className="font-heading text-2xl font-semibold mb-ds-4">API Documentatie</h2>
              <div className="prose prose-sm max-w-none">
                <h3 className="text-lg font-semibold mb-ds-2">Endpoint</h3>
                <code className="bg-muted px-2 py-1 rounded">POST /api/content/generate-direct</code>

                <h3 className="text-lg font-semibold mt-ds-4 mb-ds-2">Request Body</h3>
                <pre className="bg-muted p-ds-4 rounded overflow-x-auto">
{`{
  "topic": "string",
  "category": "string",
  "extraInput": "string (optional)"
}`}
                </pre>

                <h3 className="text-lg font-semibold mt-ds-4 mb-ds-2">Response Format</h3>
                <pre className="bg-muted p-ds-4 rounded overflow-x-auto">
{`{
  "data": {
    "content": {
      "title": "string",
      "content": "string",
      "type": "blog_post",
      "platform": "goeduitje.nl",
      "wordCount": number,
      "readingTime": number
    },
    "metadata": {
      "topic": "string",
      "category": "string",
      "generatedAt": "ISO 8601 timestamp"
    }
  }
}`}
                </pre>

                <h3 className="text-lg font-semibold mt-ds-4 mb-ds-2">Categorieën</h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>Workshop Ervaringen</li>
                  <li>Team Building</li>
                  <li>Seizoensactiviteiten</li>
                  <li>Event Tips</li>
                  <li>Event Business Insights</li>
                  <li>Activiteit Trends</li>
                  <li>Bedrijfsevents</li>
                </ul>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

// Wrap with AgentProvider
export default function PromptsPage() {
  return (
    <AgentProvider>
      <PromptsPageContent />
    </AgentProvider>
  )
}