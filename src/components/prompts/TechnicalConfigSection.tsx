"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { useAgent } from "@/lib/contexts/AgentContext"
import {
  Cpu,
  Thermometer,
  Hash,
  FileJson,
  Gauge,
  Server,
  Zap,
  Info,
  Edit,
  Save,
  X,
  TestTube,
  Loader2,
  CheckCircle,
  AlertCircle,
  RotateCcw
} from "lucide-react"

interface TechnicalConfig {
  id: string
  agentId: string
  model: string
  temperature: number
  maxTokens: number
  responseFormat: string
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

interface TestResult {
  config: {
    model: string
    temperature: number
    maxTokens: number
    responseFormat: string
  }
  testResult: {
    prompt: string
    response?: string
    error?: string
    responseTime?: string
    usage?: {
      promptTokens: number
      completionTokens: number
      totalTokens: number
    }
    finishReason?: string
  }
}

export function TechnicalConfigSection() {
  const { currentAgent, canEditAgent } = useAgent()
  const [config, setConfig] = useState<TechnicalConfig | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isTesting, setIsTesting] = useState(false)
  const [testResult, setTestResult] = useState<TestResult | null>(null)
  const [editingValues, setEditingValues] = useState<Partial<TechnicalConfig>>({})

  const canEdit = currentAgent && canEditAgent(currentAgent)

  useEffect(() => {
    fetchConfig()
  }, [currentAgent])

  const fetchConfig = async () => {
    if (!currentAgent) return

    try {
      setIsLoading(true)
      const response = await fetch(`/api/agents/${currentAgent.id}/config`)
      const result = await response.json()

      if (result.success) {
        setConfig(result.data)
      }
    } catch (error) {
      console.error("Error fetching technical config:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const startEditing = () => {
    if (!config) return
    setEditingValues({ ...config })
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setEditingValues({})
    setIsEditing(false)
  }

  const saveConfig = async () => {
    if (!currentAgent || !editingValues) return

    try {
      setIsSaving(true)
      const response = await fetch(`/api/agents/${currentAgent.id}/config`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingValues)
      })

      const result = await response.json()

      if (result.success) {
        setConfig(result.data)
        setIsEditing(false)
        setEditingValues({})
      } else {
        console.error("Error saving config:", result.error)
      }
    } catch (error) {
      console.error("Error saving config:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const testConfig = async () => {
    if (!currentAgent) return

    try {
      setIsTesting(true)
      setTestResult(null)
      const response = await fetch(`/api/agents/${currentAgent.id}/config/test`, {
        method: "POST"
      })

      const result = await response.json()
      setTestResult(result.data)
    } catch (error) {
      console.error("Error testing config:", error)
    } finally {
      setIsTesting(false)
    }
  }

  const resetConfig = async () => {
    if (!currentAgent) return

    try {
      const response = await fetch(`/api/agents/${currentAgent.id}/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resetType: "config",
          confirmReset: true
        })
      })

      const result = await response.json()

      if (result.success) {
        await fetchConfig()
        setIsEditing(false)
        setEditingValues({})
      }
    } catch (error) {
      console.error("Error resetting config:", error)
    }
  }

  const updateEditingValue = (field: keyof TechnicalConfig, value: any) => {
    setEditingValues(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const getTemperatureDescription = (temp: number) => {
    if (temp <= 0.3) return "Conservative"
    if (temp <= 0.7) return "Balanced"
    return "Creative"
  }

  const currentValues = isEditing ? editingValues : config
  const temperaturePercentage = currentValues ? (currentValues.temperature! * 100) : 70

  if (isLoading) {
    return (
      <div className="space-y-ds-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-ds-6">
          {[1, 2].map(i => (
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
      </div>
    )
  }

  if (!currentAgent) {
    return (
      <div className="space-y-ds-6">
        <div className="text-center p-ds-8">
          <p className="text-muted-foreground">Select an agent to view and edit technical configuration</p>
        </div>
      </div>
    )
  }

  if (!config) {
    return (
      <div className="space-y-ds-6">
        <div className="text-center p-ds-8">
          <p className="text-muted-foreground">No technical configuration found for this agent</p>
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
              onClick={saveConfig}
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
            {!config.isDefault && (
              <ConfirmDialog
                title="Reset Configuration to Default"
                description="This will reset the technical configuration to default values. All your custom changes will be lost. This action cannot be undone."
                confirmText="Reset Configuration"
                variant="destructive"
                onConfirm={resetConfig}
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

      {/* Main Configuration */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-ds-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="h-5 w-5" />
                <CardTitle>AI Model Configuration</CardTitle>
              </div>
              {canEdit && !isEditing && (
                <Button variant="ghost" size="sm" onClick={startEditing}>
                  <Edit className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-ds-4">
              {/* Model Selection */}
              <div>
                <Label htmlFor="model" className="text-sm font-medium">Model</Label>
                {isEditing ? (
                  <Select
                    value={currentValues?.model || ""}
                    onValueChange={(value) => updateEditingValue("model", value)}
                  >
                    <SelectTrigger className="w-full mt-2">
                      <SelectValue placeholder="Select model" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gpt-4o">GPT-4o (Latest)</SelectItem>
                      <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                      <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="flex items-center justify-between mt-2">
                    <Badge variant="secondary">{currentValues?.model}</Badge>
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  OpenAI model voor content generatie
                </p>
              </div>

              {/* Response Format */}
              <div>
                <Label htmlFor="responseFormat" className="text-sm font-medium">Response Format</Label>
                {isEditing ? (
                  <Select
                    value={currentValues?.responseFormat || ""}
                    onValueChange={(value) => updateEditingValue("responseFormat", value)}
                  >
                    <SelectTrigger className="w-full mt-2">
                      <SelectValue placeholder="Select format" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="json_object">JSON Object</SelectItem>
                      <SelectItem value="text">Plain Text</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="flex items-center justify-between mt-2">
                    <Badge variant="secondary">{currentValues?.responseFormat}</Badge>
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  Output format voor gegenereerde content
                </p>
              </div>

              {/* Max Tokens */}
              <div>
                <Label htmlFor="maxTokens" className="text-sm font-medium">Max Tokens</Label>
                {isEditing ? (
                  <Input
                    id="maxTokens"
                    type="number"
                    min="100"
                    max="4000"
                    value={currentValues?.maxTokens || ""}
                    onChange={(e) => updateEditingValue("maxTokens", parseInt(e.target.value))}
                    className="mt-2"
                  />
                ) : (
                  <div className="flex items-center justify-between mt-2">
                    <Badge variant="secondary">{currentValues?.maxTokens}</Badge>
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  Maximale lengte van de response (100-4000)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Thermometer className="h-5 w-5" />
              <CardTitle>Temperature Setting</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-ds-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl font-bold">{currentValues?.temperature?.toFixed(1) || "0.7"}</span>
                  <Badge variant="outline">{getTemperatureDescription(currentValues?.temperature || 0.7)}</Badge>
                </div>
                {isEditing ? (
                  <Slider
                    value={[currentValues?.temperature || 0.7]}
                    onValueChange={(value) => updateEditingValue("temperature", value[0])}
                    max={1}
                    min={0}
                    step={0.1}
                    className="w-full"
                  />
                ) : (
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${temperaturePercentage}%` }}
                    />
                  </div>
                )}
                <div className="flex justify-between text-xs text-muted-foreground mt-2">
                  <span>Deterministisch (0.0)</span>
                  <span>Creatief (1.0)</span>
                </div>
              </div>
              <div className="text-sm text-muted-foreground">
                Een gebalanceerde temperatuur die zorgt voor creatieve maar coherente content.
                Lager = meer voorspelbaar, hoger = meer variatie.
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Configuration Testing */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TestTube className="h-5 w-5" />
              <CardTitle>Configuration Testing</CardTitle>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={testConfig}
              disabled={isTesting || !currentAgent}
            >
              {isTesting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <TestTube className="h-4 w-4 mr-2" />
              )}
              Test Configuration
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {testResult ? (
            <div className="space-y-ds-4">
              {testResult.testResult.error ? (
                <div className="flex items-start gap-3 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                  <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
                  <div>
                    <h4 className="font-medium text-destructive">Test Failed</h4>
                    <p className="text-sm text-destructive/80 mt-1">{testResult.testResult.error}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-3 bg-success/10 border border-success/20 rounded-md">
                    <CheckCircle className="h-5 w-5 text-success mt-0.5" />
                    <div>
                      <h4 className="font-medium text-success">Test Successful</h4>
                      <p className="text-sm text-success/80 mt-1">Configuration is working correctly</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <h5 className="font-medium text-sm">Response Time</h5>
                      <p className="text-lg font-bold">{testResult.testResult.responseTime}</p>
                    </div>
                    <div className="space-y-2">
                      <h5 className="font-medium text-sm">Token Usage</h5>
                      <p className="text-lg font-bold">{testResult.testResult.usage?.totalTokens || 0}</p>
                    </div>
                    <div className="space-y-2">
                      <h5 className="font-medium text-sm">Finish Reason</h5>
                      <Badge variant="secondary">{testResult.testResult.finishReason}</Badge>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium text-sm mb-2">Test Response</h5>
                    <div className="bg-muted p-3 rounded-md">
                      <p className="text-sm">{testResult.testResult.response}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <TestTube className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">
                Test your configuration with a sample prompt to verify it&apos;s working correctly.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* API Details */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            <CardTitle>API Integration Details</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-ds-6">
            <div>
              <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Performance
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Avg Response Time</span>
                  <span className="font-medium">2-4 sec</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Token Usage</span>
                  <span className="font-medium">~1500/request</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Success Rate</span>
                  <span className="font-medium">99.9%</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
                <FileJson className="h-4 w-4" />
                Request Structure
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Method</span>
                  <Badge variant="outline" className="text-xs">POST</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Content-Type</span>
                  <span className="font-mono text-xs">application/json</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Auth</span>
                  <span className="font-medium">API Key</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
                <Gauge className="h-4 w-4" />
                Limits & Quotas
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rate Limit</span>
                  <span className="font-medium">500 req/min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Max Context</span>
                  <span className="font-medium">128k tokens</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Timeout</span>
                  <span className="font-medium">30 sec</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Examples */}
      <Card>
        <CardHeader>
          <CardTitle>API Implementation Example</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-muted p-ds-4 rounded-md overflow-x-auto">
            <pre className="text-sm font-mono">
{`const completion = await openai.chat.completions.create({
  model: "${currentValues?.model || "gpt-4o"}",
  messages: [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt }
  ],
  temperature: ${currentValues?.temperature || 0.7},
  max_tokens: ${currentValues?.maxTokens || 1000},
  response_format: { type: "${currentValues?.responseFormat || "json_object"}" }
})`}
            </pre>
          </div>
        </CardContent>
      </Card>

      {/* Additional Information */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            <CardTitle>Additional Information</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-ds-3 text-sm">
            <div>
              <h4 className="font-medium mb-1">Token Calculation</h4>
              <p className="text-muted-foreground">
                Ongeveer 1 token = 4 karakters in het Nederlands. Een gemiddeld artikel van 400 woorden gebruikt ongeveer 800-1000 tokens.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-1">Cost Optimization</h4>
              <p className="text-muted-foreground">
                System prompts worden gecached per categorie om herhaalde kosten te minimaliseren. Content wordt on-demand gegenereerd.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-1">Error Handling</h4>
              <p className="text-muted-foreground">
                Bij API fouten wordt automatisch een fallback response gegeven met duidelijke error messaging naar de gebruiker.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}