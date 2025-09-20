"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { useAgent } from "@/lib/contexts/AgentContext"
import {
  FileText,
  Target,
  Globe,
  Search,
  Code,
  Edit,
  Save,
  X,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
  Loader2,
  RotateCcw,
  TestTube
} from "lucide-react"

interface WritingInstructions {
  id: string
  agentId: string
  userPromptTemplate: string
  contentRequirements: string
  languageGuidelines: string
  seoOptimization: string
  outputFormat: string
  isDefault: boolean
  createdAt: string
  updatedAt: string
  contentRequirementsArray: string[]
  languageGuidelinesArray: string[]
  seoOptimizationArray: string[]
  outputFormatParsed: any
}

interface ValidationResult {
  isValid: boolean
  validationResults: {
    outputFormat: {
      isValid: boolean
      error: string | null
      parsedValue: any
    }
    userPromptTemplate: {
      isValid: boolean
      error: string | null
      hasRequiredPlaceholders: boolean
      placeholders: string[]
    }
  }
  recommendations: string[]
}

interface WritingInstructionsSectionProps {
  searchQuery: string
}

export function WritingInstructionsSection({ searchQuery }: WritingInstructionsSectionProps) {
  const { currentAgent, canEditAgent } = useAgent()
  const [instructions, setInstructions] = useState<WritingInstructions | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isValidating, setIsValidating] = useState(false)
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null)
  const [editingValues, setEditingValues] = useState<Partial<WritingInstructions>>({})

  const canEdit = currentAgent && canEditAgent(currentAgent)

  useEffect(() => {
    fetchInstructions()
  }, [currentAgent])

  const fetchInstructions = async () => {
    if (!currentAgent) return

    try {
      setIsLoading(true)
      const response = await fetch(`/api/agents/${currentAgent.id}/instructions`)
      const result = await response.json()

      if (result.success) {
        setInstructions(result.data)
      }
    } catch (error) {
      console.error("Error fetching writing instructions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const startEditing = () => {
    if (!instructions) return
    setEditingValues({ ...instructions })
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setEditingValues({})
    setIsEditing(false)
    setValidationResult(null)
  }

  const saveInstructions = async () => {
    if (!currentAgent || !editingValues) return

    try {
      setIsSaving(true)
      const response = await fetch(`/api/agents/${currentAgent.id}/instructions`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingValues)
      })

      const result = await response.json()

      if (result.success) {
        setInstructions(result.data)
        setIsEditing(false)
        setEditingValues({})
        setValidationResult(null)
      } else {
        console.error("Error saving instructions:", result.error)
      }
    } catch (error) {
      console.error("Error saving instructions:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const validateInstructions = async () => {
    if (!currentAgent || !editingValues) return

    try {
      setIsValidating(true)
      const response = await fetch(`/api/agents/${currentAgent.id}/instructions/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          outputFormat: editingValues.outputFormat,
          userPromptTemplate: editingValues.userPromptTemplate
        })
      })

      const result = await response.json()

      if (result.success) {
        setValidationResult(result.data)
      }
    } catch (error) {
      console.error("Error validating instructions:", error)
    } finally {
      setIsValidating(false)
    }
  }

  const resetInstructions = async () => {
    if (!currentAgent) return

    try {
      const response = await fetch(`/api/agents/${currentAgent.id}/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resetType: "instructions",
          confirmReset: true
        })
      })

      const result = await response.json()

      if (result.success) {
        await fetchInstructions()
        setIsEditing(false)
        setEditingValues({})
        setValidationResult(null)
      }
    } catch (error) {
      console.error("Error resetting instructions:", error)
    }
  }

  const updateEditingValue = (field: keyof WritingInstructions, value: any) => {
    setEditingValues(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const addArrayItem = (field: "contentRequirementsArray" | "languageGuidelinesArray" | "seoOptimizationArray") => {
    const currentArray = editingValues[field] || []
    updateEditingValue(field, [...currentArray, ""])
  }

  const updateArrayItem = (field: "contentRequirementsArray" | "languageGuidelinesArray" | "seoOptimizationArray", index: number, value: string) => {
    const currentArray = editingValues[field] || []
    const newArray = [...currentArray]
    newArray[index] = value
    updateEditingValue(field, newArray)
  }

  const removeArrayItem = (field: "contentRequirementsArray" | "languageGuidelinesArray" | "seoOptimizationArray", index: number) => {
    const currentArray = editingValues[field] || []
    const newArray = currentArray.filter((_, i) => i !== index)
    updateEditingValue(field, newArray)
  }

  const matchesSearch = (text: string) => {
    return searchQuery === "" || text.toLowerCase().includes(searchQuery.toLowerCase())
  }

  const currentValues = isEditing ? editingValues : instructions

  if (isLoading) {
    return (
      <div className="space-y-ds-6">
        {[1, 2, 3, 4].map(i => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-6 bg-muted rounded w-1/2" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="h-4 bg-muted rounded w-3/4" />
                <div className="h-4 bg-muted rounded w-1/2" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!currentAgent) {
    return (
      <div className="space-y-ds-6">
        <div className="text-center p-ds-8">
          <p className="text-muted-foreground">Select an agent to view and edit writing instructions</p>
        </div>
      </div>
    )
  }

  if (!instructions) {
    return (
      <div className="space-y-ds-6">
        <div className="text-center p-ds-8">
          <p className="text-muted-foreground">No writing instructions found for this agent</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-ds-6">
      {/* Edit Actions */}
      {isEditing && (
        <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md">
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={saveInstructions}
              disabled={isSaving}
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Save Changes
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={cancelEditing}
              disabled={isSaving}
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={validateInstructions}
              disabled={isValidating}
            >
              {isValidating ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <TestTube className="h-4 w-4 mr-2" />
              )}
              Validate
            </Button>
            {!instructions.isDefault && (
              <ConfirmDialog
                title="Reset Instructions to Default"
                description="This will reset the writing instructions to default values. All your custom changes will be lost. This action cannot be undone."
                confirmText="Reset Instructions"
                variant="destructive"
                onConfirm={resetInstructions}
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

      {/* Validation Results */}
      {validationResult && (
        <Card className={`border-2 ${validationResult.isValid ? "border-success/20 bg-success/5" : "border-destructive/20 bg-destructive/5"}`}>
          <CardHeader>
            <div className="flex items-center gap-2">
              {validationResult.isValid ? (
                <CheckCircle className="h-5 w-5 text-success" />
              ) : (
                <AlertCircle className="h-5 w-5 text-destructive" />
              )}
              <CardTitle className={validationResult.isValid ? "text-success" : "text-destructive"}>
                Validation {validationResult.isValid ? "Successful" : "Failed"}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {validationResult.recommendations.map((rec, index) => (
                <div key={index} className="flex items-start gap-2">
                  <div className="mt-1">
                    <div className="h-2 w-2 rounded-full bg-current opacity-60" />
                  </div>
                  <span className="text-sm">{rec}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* User Prompt Template */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              <CardTitle>User Prompt Template</CardTitle>
            </div>
            {canEdit && !isEditing && (
              <Button variant="ghost" size="sm" onClick={startEditing}>
                <Edit className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-ds-4">
              <div>
                <Label htmlFor="userPromptTemplate">Template</Label>
                <Textarea
                  id="userPromptTemplate"
                  value={currentValues?.userPromptTemplate || ""}
                  onChange={(e) => updateEditingValue("userPromptTemplate", e.target.value)}
                  rows={4}
                  className="mt-2 font-mono"
                  placeholder="Onderwerp: {topic}&#10;{extraInput}&#10;&#10;Creëer een complete content stuk (titel + content) van ongeveer 300-500 woorden dat perfect past bij het onderwerp en de categorie. Gebruik de Nederlandse taal en zorg voor hoogwaardige, engaging content die geschikt is voor publicatie op goeduitje.nl.&#10;&#10;Formatteer als JSON met:&#10;{&#10;  &quot;title&quot;: &quot;De titel&quot;,&#10;  &quot;content&quot;: &quot;De volledige content met \\n voor nieuwe regels&quot;,&#10;  &quot;type&quot;: &quot;blog_post&quot;,&#10;  &quot;platform&quot;: &quot;goeduitje.nl&quot;&#10;}"
                />
              </div>
            </div>
          ) : (
            <div className="bg-muted p-ds-4 rounded-md">
              <pre className="text-sm whitespace-pre-wrap font-mono">
                {currentValues?.userPromptTemplate}
              </pre>
            </div>
          )}
          <div className="mt-ds-4 space-y-2">
            <p className="text-sm text-muted-foreground">
              Dit template wordt gebruikt voor elke content generatie request. Variabelen:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Badge variant="secondary" className="justify-start">
                <code className="mr-2">{"{topic}"}</code> - Het onderwerp van de content
              </Badge>
              <Badge variant="secondary" className="justify-start">
                <code className="mr-2">{"{extraInput}"}</code> - Optionele extra informatie
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content Requirements */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            <CardTitle>Content Vereisten</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-ds-4">
              {(currentValues?.contentRequirementsArray || []).map((requirement, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    value={requirement}
                    onChange={(e) => updateArrayItem("contentRequirementsArray", index, e.target.value)}
                    placeholder="Content vereiste..."
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeArrayItem("contentRequirementsArray", index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => addArrayItem("contentRequirementsArray")}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Requirement
              </Button>
            </div>
          ) : (
            <div className="space-y-ds-4">
              {(currentValues?.contentRequirementsArray || []).map((requirement, index) => (
                matchesSearch(requirement) && (
                  <div key={index} className="flex items-start gap-3">
                    <div className="mt-1">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                    </div>
                    <span className="text-sm">{requirement}</span>
                  </div>
                )
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Language Guidelines */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            <CardTitle>Taal Richtlijnen</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-ds-4">
              {(currentValues?.languageGuidelinesArray || []).map((guideline, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    value={guideline}
                    onChange={(e) => updateArrayItem("languageGuidelinesArray", index, e.target.value)}
                    placeholder="Taal richtlijn..."
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeArrayItem("languageGuidelinesArray", index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => addArrayItem("languageGuidelinesArray")}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Guideline
              </Button>
            </div>
          ) : (
            <div className="space-y-ds-4">
              {(currentValues?.languageGuidelinesArray || []).map((guideline, index) => (
                matchesSearch(guideline) && (
                  <div key={index} className="flex items-start gap-3">
                    <div className="mt-1">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                    </div>
                    <span className="text-sm">{guideline}</span>
                  </div>
                )
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* SEO Optimization */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            <CardTitle>SEO Optimalisatie</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-ds-4">
              {(currentValues?.seoOptimizationArray || []).map((seo, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    value={seo}
                    onChange={(e) => updateArrayItem("seoOptimizationArray", index, e.target.value)}
                    placeholder="SEO regel..."
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeArrayItem("seoOptimizationArray", index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => addArrayItem("seoOptimizationArray")}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add SEO Rule
              </Button>
            </div>
          ) : (
            <div className="space-y-ds-4">
              {(currentValues?.seoOptimizationArray || []).map((seo, index) => (
                matchesSearch(seo) && (
                  <div key={index} className="flex items-start gap-3">
                    <div className="mt-1">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                    </div>
                    <span className="text-sm">{seo}</span>
                  </div>
                )
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Output Format */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Code className="h-5 w-5" />
            <CardTitle>Output Formaat</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-ds-4">
              <div>
                <Label htmlFor="outputFormat">JSON Format</Label>
                <Textarea
                  id="outputFormat"
                  value={currentValues?.outputFormat || ""}
                  onChange={(e) => updateEditingValue("outputFormat", e.target.value)}
                  rows={6}
                  className="mt-2 font-mono"
                  placeholder='{"title": "Title", "content": "Content"}'
                />
              </div>
            </div>
          ) : (
            <div className="bg-muted p-ds-4 rounded-md">
              <pre className="text-sm whitespace-pre-wrap font-mono">
                {currentValues?.outputFormat}
              </pre>
            </div>
          )}
          <div className="mt-ds-4 space-y-2">
            <p className="text-sm text-muted-foreground">
              Alle gegenereerde content wordt in dit JSON formaat teruggegeven voor consistente verwerking.
            </p>
            <div className="p-3 bg-info/10 border border-info/20 rounded-md">
              <p className="text-sm text-info-foreground">
                <strong>💡 SEO Integration:</strong> SEO optimalisatie regels, content vereisten en taal richtlijnen worden automatisch toegevoegd aan elke content generatie request wanneer ze ingevuld zijn.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}