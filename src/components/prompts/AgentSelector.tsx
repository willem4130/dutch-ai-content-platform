"use client"

import React, { useState } from "react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAgent } from "@/lib/contexts/AgentContext"
import {
  Bot,
  Copy,
  Plus,
  MoreHorizontal,
  Star,
  Settings,
  Users,
  RotateCcw
} from "lucide-react"
import { cn } from "@/lib/utils"

interface AgentSelectorProps {
  className?: string
  showActions?: boolean
  showCreateButton?: boolean
}

export function AgentSelector({
  className,
  showActions = true,
  showCreateButton = true
}: AgentSelectorProps) {
  const {
    currentAgent,
    availableAgents,
    setCurrentAgent,
    isLoading,
    isDefaultAgent,
    canEditAgent,
    duplicateAgent,
  } = useAgent()

  const [isDuplicating, setIsDuplicating] = useState(false)

  const handleAgentChange = (agentId: string) => {
    const agent = availableAgents.find(a => a.id === agentId)
    if (agent) {
      setCurrentAgent(agent)
    }
  }

  const handleDuplicate = async () => {
    if (!currentAgent) return

    setIsDuplicating(true)
    try {
      await duplicateAgent(currentAgent.id, {
        name: `${currentAgent.name} (Copy)`,
        description: `Copy of ${currentAgent.name}`,
        copyPrompts: true,
        copyConfig: true,
        copyInstructions: true,
      })
    } finally {
      setIsDuplicating(false)
    }
  }

  const handleResetAgent = async () => {
    if (!currentAgent) return

    try {
      await resetAgent(currentAgent.id, "all")
    } catch (error) {
      console.error("Error resetting agent:", error)
    }
  }

  if (isLoading) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <div className="animate-pulse bg-muted h-10 w-48 rounded-md" />
        {showCreateButton && (
          <div className="animate-pulse bg-muted h-10 w-24 rounded-md" />
        )}
      </div>
    )
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {/* Agent Selection Dropdown */}
      <div className="flex-1 min-w-0">
        <Select
          value={currentAgent?.id || ""}
          onValueChange={handleAgentChange}
        >
          <SelectTrigger className="w-full">
            <div className="flex items-center gap-2 min-w-0">
              <Bot className="h-4 w-4 flex-shrink-0" />
              <SelectValue placeholder="Select an agent">
                {currentAgent && (
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="truncate">{currentAgent.name}</span>
                    {isDefaultAgent(currentAgent) && (
                      <Star className="h-3 w-3 text-yellow-500 flex-shrink-0" />
                    )}
                  </div>
                )}
              </SelectValue>
            </div>
          </SelectTrigger>
          <SelectContent>
            {availableAgents.map((agent) => (
              <SelectItem key={agent.id} value={agent.id}>
                <div className="flex items-center gap-2 w-full">
                  <Bot className="h-4 w-4" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate">{agent.name}</span>
                      {isDefaultAgent(agent) && (
                        <Star className="h-3 w-3 text-yellow-500" />
                      )}
                    </div>
                    {agent.description && (
                      <p className="text-xs text-muted-foreground truncate">
                        {agent.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {isDefaultAgent(agent) && (
                      <Badge variant="secondary" className="text-xs">
                        Default
                      </Badge>
                    )}
                    {agent.companyId && (
                      <Users className="h-3 w-3 text-muted-foreground" />
                    )}
                  </div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Action Buttons */}
      {showActions && currentAgent && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Agent actions</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleDuplicate} disabled={isDuplicating}>
              <Copy className="h-4 w-4 mr-2" />
              {isDuplicating ? "Duplicating..." : "Duplicate Agent"}
            </DropdownMenuItem>

            {canEditAgent(currentAgent) && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Settings className="h-4 w-4 mr-2" />
                  Edit Agent
                </DropdownMenuItem>
                <ConfirmDialog
                  title="Reset Agent to Defaults"
                  description={`This will reset "${currentAgent.name}" completely to default settings. All custom prompts, configurations, and instructions will be lost. This action cannot be undone.`}
                  confirmText="Reset Agent"
                  variant="destructive"
                  onConfirm={handleResetAgent}
                >
                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Reset to Defaults
                  </DropdownMenuItem>
                </ConfirmDialog>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {/* Create New Agent Button */}
      {showCreateButton && (
        <Button variant="outline" size="sm">
          <Plus className="h-4 w-4 mr-2" />
          New Agent
        </Button>
      )}
    </div>
  )
}

// Agent info display component
export function AgentInfo({ className }: { className?: string }) {
  const { currentAgent, isDefaultAgent } = useAgent()

  if (!currentAgent) return null

  return (
    <div className={cn("flex items-center gap-2 text-sm text-muted-foreground", className)}>
      <Bot className="h-4 w-4" />
      <span className="truncate">
        Currently using: <span className="font-medium text-foreground">{currentAgent.name}</span>
      </span>
      {isDefaultAgent(currentAgent) && (
        <Badge variant="secondary" className="text-xs">
          <Star className="h-3 w-3 mr-1" />
          Default
        </Badge>
      )}
    </div>
  )
}

// Simplified agent selector for forms
export function AgentSelectorCompact({ className }: { className?: string }) {
  return (
    <AgentSelector
      className={cn("max-w-xs", className)}
      showActions={false}
      showCreateButton={false}
    />
  )
}