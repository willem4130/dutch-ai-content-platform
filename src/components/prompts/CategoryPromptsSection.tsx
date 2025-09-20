"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { useAgent } from "@/lib/contexts/AgentContext"
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Hash,
  Target,
  Volume2,
  Edit,
  Save,
  X,
  Plus,
  Trash2,
  RotateCcw
} from "lucide-react"
import { cn } from "@/lib/utils"

interface CategoryPrompt {
  category: string
  name: string
  description: string
  prompt: string
  keyPoints: string
  keyPointsArray: string[]
  tone: string
  focus: string
  icon: string
  isDefault: boolean
}

interface CategoryPromptsSectionProps {
  searchQuery: string
}

export function CategoryPromptsSection({ searchQuery }: CategoryPromptsSectionProps) {
  const { currentAgent, canEditAgent } = useAgent()
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())
  const [copiedPrompt, setCopiedPrompt] = useState<string | null>(null)
  const [editingPrompts, setEditingPrompts] = useState<Set<string>>(new Set())
  const [categoryPrompts, setCategoryPrompts] = useState<CategoryPrompt[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editingValues, setEditingValues] = useState<Record<string, Partial<CategoryPrompt>>>({})

  const canEdit = currentAgent && canEditAgent(currentAgent)

  useEffect(() => {
    fetchCategoryPrompts()
  }, [currentAgent])

  const fetchCategoryPrompts = async () => {
    if (!currentAgent) return

    try {
      setIsLoading(true)
      const response = await fetch(`/api/agents/${currentAgent.id}/prompts`)
      const result = await response.json()

      if (result.success) {
        setCategoryPrompts(result.data)
      }
    } catch (error) {
      console.error("Error fetching category prompts:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredCategories = categoryPrompts.filter(prompt =>
    searchQuery === "" ||
    prompt.prompt.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prompt.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prompt.keyPointsArray.some(point => point.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const toggleExpanded = (category: string) => {
    const newExpanded = new Set(expandedCategories)
    if (newExpanded.has(category)) {
      newExpanded.delete(category)
    } else {
      newExpanded.add(category)
    }
    setExpandedCategories(newExpanded)
  }

  const copyToClipboard = async (text: string, category: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedPrompt(category)
      setTimeout(() => setCopiedPrompt(null), 2000)
    } catch (err) {
      console.error("Failed to copy text: ", err)
    }
  }

  const startEditing = (category: string, prompt: CategoryPrompt) => {
    setEditingPrompts(prev => new Set([...prev, category]))
    setEditingValues(prev => ({
      ...prev,
      [category]: { ...prompt }
    }))
  }

  const cancelEditing = (category: string) => {
    setEditingPrompts(prev => {
      const newSet = new Set(prev)
      newSet.delete(category)
      return newSet
    })
    setEditingValues(prev => {
      const newValues = { ...prev }
      delete newValues[category]
      return newValues
    })
  }

  const savePrompt = async (category: string) => {
    if (!currentAgent || !editingValues[category]) return

    try {
      const response = await fetch(`/api/agents/${currentAgent.id}/prompts/${encodeURIComponent(category)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingValues[category])
      })

      const result = await response.json()

      if (result.success) {
        await fetchCategoryPrompts()
        cancelEditing(category)
      } else {
        console.error("Error saving prompt:", result.error)
      }
    } catch (error) {
      console.error("Error saving prompt:", error)
    }
  }

  const resetPrompt = async (category: string) => {
    if (!currentAgent) return

    try {
      const response = await fetch(`/api/agents/${currentAgent.id}/prompts/${encodeURIComponent(category)}/reset`, {
        method: "POST"
      })

      const result = await response.json()

      if (result.success) {
        await fetchCategoryPrompts()
        cancelEditing(category)
      } else {
        console.error("Error resetting prompt:", result.error)
      }
    } catch (error) {
      console.error("Error resetting prompt:", error)
    }
  }

  const updateEditingValue = (category: string, field: keyof CategoryPrompt, value: string | string[]) => {
    setEditingValues(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value,
        ...(field === "keyPointsArray" && { keyPoints: Array.isArray(value) ? value.join(", ") : value })
      }
    }))
  }

  if (isLoading) {
    return (
      <div className="space-y-ds-6">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-2xl font-semibold">Category System Prompts</h2>
        </div>
        <div className="space-y-ds-4">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-1/3" />
                <div className="h-4 bg-muted rounded w-2/3" />
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!currentAgent) {
    return (
      <div className="space-y-ds-6">
        <div className="text-center p-ds-8">
          <p className="text-muted-foreground">Select an agent to view and edit prompts</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-ds-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-2xl font-semibold">Category System Prompts</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {canEdit ? "Click Edit to modify prompts" : "Read-only view of default prompts"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setExpandedCategories(new Set(categoryPrompts.map(p => p.category)))}
          >
            Expand All
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setExpandedCategories(new Set())}
          >
            Collapse All
          </Button>
        </div>
      </div>

      <div className="space-y-ds-4">
        {filteredCategories.map((prompt) => {
          const isExpanded = expandedCategories.has(prompt.category)
          const isCopied = copiedPrompt === prompt.category
          const isEditing = editingPrompts.has(prompt.category)
          const currentValues = editingValues[prompt.category] || prompt

          return (
            <Card key={prompt.category} className="overflow-hidden">
              <CardHeader
                className="cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => toggleExpanded(prompt.category)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{prompt.icon}</span>
                      <CardTitle className="text-xl">{prompt.name}</CardTitle>
                      {prompt.isDefault && (
                        <Badge variant="secondary" className="text-xs">Default</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {prompt.description}
                    </p>
                    <div className="flex items-center gap-2 mt-3">
                      <Badge variant="outline" className="text-xs">
                        <Volume2 className="h-3 w-3 mr-1" />
                        {prompt.tone}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        <Target className="h-3 w-3 mr-1" />
                        {prompt.focus}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        <Hash className="h-3 w-3 mr-1" />
                        {prompt.keyPointsArray.length} key points
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {canEdit && !isEditing && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          startEditing(prompt.category, prompt)
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}
                    {isExpanded ? (
                      <ChevronUp className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                </div>
              </CardHeader>

              {isExpanded && (
                <CardContent className="pt-0">
                  <div className="space-y-ds-4">
                    {/* Edit Actions */}
                    {isEditing && (
                      <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => savePrompt(prompt.category)}
                          >
                            <Save className="h-4 w-4 mr-2" />
                            Save Changes
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => cancelEditing(prompt.category)}
                          >
                            <X className="h-4 w-4 mr-2" />
                            Cancel
                          </Button>
                          {!prompt.isDefault && (
                            <ConfirmDialog
                              title="Reset Prompt to Default"
                              description={`This will reset the "${prompt.name}" prompt to its default values. All your custom changes will be lost. This action cannot be undone.`}
                              confirmText="Reset Prompt"
                              variant="destructive"
                              onConfirm={() => resetPrompt(prompt.category)}
                            >
                              <Button variant="destructive" size="sm">
                                <RotateCcw className="h-4 w-4 mr-2" />
                                Reset to Default
                              </Button>
                            </ConfirmDialog>
                          )}
                        </div>
                      </div>
                    )}

                    {/* System Prompt */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-sm">System Prompt</h4>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            copyToClipboard(currentValues.prompt || "", prompt.category)
                          }}
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-4 w-4 mr-2" />
                              Gekopieerd
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4 mr-2" />
                              Kopieer
                            </>
                          )}
                        </Button>
                      </div>
                      {isEditing ? (
                        <Textarea
                          value={currentValues.prompt || ""}
                          onChange={(e) => updateEditingValue(prompt.category, "prompt", e.target.value)}
                          className="min-h-[200px] font-mono text-sm"
                          placeholder="Enter system prompt..."
                        />
                      ) : (
                        <div className="bg-muted p-ds-4 rounded-md">
                          <pre className="text-sm whitespace-pre-wrap font-mono">
                            {prompt.prompt}
                          </pre>
                        </div>
                      )}
                    </div>

                    {/* Key Points */}
                    <div>
                      <h4 className="font-medium text-sm mb-2">Key Points</h4>
                      {isEditing ? (
                        <div className="space-y-2">
                          <Input
                            value={currentValues.keyPointsArray?.join(", ") || ""}
                            onChange={(e) => updateEditingValue(prompt.category, "keyPointsArray", e.target.value.split(", ").filter(p => p.trim()))}
                            placeholder="Enter key points separated by commas..."
                          />
                          <p className="text-xs text-muted-foreground">
                            Separate multiple points with commas
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {prompt.keyPointsArray.map((point, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-2 text-sm"
                            >
                              <div className="h-2 w-2 rounded-full bg-primary" />
                              <span>{point}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Metadata */}
                    <div className="flex items-center gap-4 pt-2 border-t text-xs text-muted-foreground">
                      <span>Prompt lengte: {(currentValues.prompt || prompt.prompt).split(" ").length} woorden</span>
                      <span>Karakters: {(currentValues.prompt || prompt.prompt).length}</span>
                      {prompt.isDefault && <span>• Default prompt</span>}
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>

      {filteredCategories.length === 0 && searchQuery && (
        <Card className="p-ds-8 text-center">
          <p className="text-muted-foreground">
            Geen prompts gevonden voor &quot;{searchQuery}&quot;
          </p>
        </Card>
      )}

      {filteredCategories.length === 0 && !searchQuery && !isLoading && (
        <Card className="p-ds-8 text-center">
          <p className="text-muted-foreground">
            No category prompts found for this agent
          </p>
        </Card>
      )}
    </div>
  )
}