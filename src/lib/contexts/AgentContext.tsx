"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { AIAgent } from "@/lib/validations/ai-agents"

interface AgentContextType {
  // Current agent state
  currentAgent: AIAgent | null
  availableAgents: AIAgent[]
  isLoading: boolean
  error: string | null

  // Agent management
  setCurrentAgent: (agent: AIAgent) => void
  refreshAgents: () => Promise<void>
  createAgent: (agentData: Partial<AIAgent>) => Promise<AIAgent | null>
  duplicateAgent: (sourceId: string, options: {
    name: string
    description?: string
    copyPrompts?: boolean
    copyConfig?: boolean
    copyInstructions?: boolean
  }) => Promise<AIAgent | null>
  resetAgent: (agentId: string, resetType: "all" | "prompts" | "config" | "instructions") => Promise<boolean>

  // Utility functions
  isDefaultAgent: (agent: AIAgent) => boolean
  canEditAgent: (agent: AIAgent) => boolean
}

const AgentContext = createContext<AgentContextType | undefined>(undefined)

interface AgentProviderProps {
  children: ReactNode
  initialAgentId?: string
}

export function AgentProvider({ children, initialAgentId }: AgentProviderProps) {
  const [currentAgent, setCurrentAgentState] = useState<AIAgent | null>(null)
  const [availableAgents, setAvailableAgents] = useState<AIAgent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch all available agents
  const refreshAgents = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch("/api/agents?includeDefault=true")
      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || "Failed to fetch agents")
      }

      setAvailableAgents(result.data)

      // Set default agent if no current agent
      if (!currentAgent && result.data.length > 0) {
        const defaultAgent = result.data.find((agent: AIAgent) => agent.isDefault) || result.data[0]
        setCurrentAgentState(defaultAgent)
      }

    } catch (err) {
      console.error("Error fetching agents:", err)
      setError(err instanceof Error ? err.message : "Failed to fetch agents")
    } finally {
      setIsLoading(false)
    }
  }

  // Set current agent with validation
  const setCurrentAgent = (agent: AIAgent) => {
    setCurrentAgentState(agent)
    // Store in localStorage for persistence
    localStorage.setItem("selectedAgentId", agent.id)
  }

  // Create new agent
  const createAgent = async (agentData: Partial<AIAgent>): Promise<AIAgent | null> => {
    try {
      const response = await fetch("/api/agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(agentData)
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || "Failed to create agent")
      }

      // Refresh agents list and set as current
      await refreshAgents()
      setCurrentAgent(result.data)

      return result.data
    } catch (err) {
      console.error("Error creating agent:", err)
      setError(err instanceof Error ? err.message : "Failed to create agent")
      return null
    }
  }

  // Duplicate existing agent
  const duplicateAgent = async (
    sourceId: string,
    options: {
      name: string
      description?: string
      copyPrompts?: boolean
      copyConfig?: boolean
      copyInstructions?: boolean
    }
  ): Promise<AIAgent | null> => {
    try {
      const response = await fetch(`/api/agents/${sourceId}/duplicate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(options)
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || "Failed to duplicate agent")
      }

      // Refresh agents list and set as current
      await refreshAgents()
      setCurrentAgent(result.data)

      return result.data
    } catch (err) {
      console.error("Error duplicating agent:", err)
      setError(err instanceof Error ? err.message : "Failed to duplicate agent")
      return null
    }
  }

  // Reset agent to defaults
  const resetAgent = async (
    agentId: string,
    resetType: "all" | "prompts" | "config" | "instructions"
  ): Promise<boolean> => {
    try {
      const response = await fetch(`/api/agents/${agentId}/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resetType,
          confirmReset: true
        })
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error || "Failed to reset agent")
      }

      // Refresh agents and update current if it was reset
      await refreshAgents()
      if (currentAgent?.id === agentId) {
        setCurrentAgent(result.data)
      }

      return true
    } catch (err) {
      console.error("Error resetting agent:", err)
      setError(err instanceof Error ? err.message : "Failed to reset agent")
      return false
    }
  }

  // Utility functions
  const isDefaultAgent = (agent: AIAgent): boolean => {
    return agent.isDefault === true
  }

  const canEditAgent = (agent: AIAgent): boolean => {
    // Allow editing of all agents - users should be able to customize prompts and instructions
    return true
  }

  // Initialize on mount
  useEffect(() => {
    const initialize = async () => {
      await refreshAgents()

      // Try to restore selected agent from localStorage
      if (initialAgentId) {
        const agent = availableAgents.find(a => a.id === initialAgentId)
        if (agent) {
          setCurrentAgent(agent)
        }
      } else {
        const savedAgentId = localStorage.getItem("selectedAgentId")
        if (savedAgentId) {
          const agent = availableAgents.find(a => a.id === savedAgentId)
          if (agent) {
            setCurrentAgent(agent)
          }
        }
      }
    }

    initialize()
  }, [])

  const value: AgentContextType = {
    currentAgent,
    availableAgents,
    isLoading,
    error,
    setCurrentAgent,
    refreshAgents,
    createAgent,
    duplicateAgent,
    resetAgent,
    isDefaultAgent,
    canEditAgent,
  }

  return (
    <AgentContext.Provider value={value}>
      {children}
    </AgentContext.Provider>
  )
}

// Custom hook to use agent context
export function useAgent(): AgentContextType {
  const context = useContext(AgentContext)
  if (context === undefined) {
    throw new Error("useAgent must be used within an AgentProvider")
  }
  return context
}

// Helper hook for agent selection
export function useAgentSelection() {
  const { currentAgent, availableAgents, setCurrentAgent, isLoading } = useAgent()

  return {
    selectedAgent: currentAgent,
    agents: availableAgents,
    selectAgent: setCurrentAgent,
    isLoading,
  }
}