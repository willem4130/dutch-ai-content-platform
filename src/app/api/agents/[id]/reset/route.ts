import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { ResetAgentRequestSchema } from "@/lib/validations/ai-agents"

const prisma = new PrismaClient()

// POST /api/agents/[id]/reset - Reset agent to defaults
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json()
    const { resetType, confirmReset } = ResetAgentRequestSchema.parse(body)
    const resolvedParams = await params

    // Check if target agent exists
    const targetAgent = await prisma.aIAgent.findUnique({
      where: { id: resolvedParams.id },
      include: {
        categoryPrompts: true,
        technicalConfig: true,
        writingInstructions: true,
      }
    })

    if (!targetAgent) {
      return NextResponse.json(
        { success: false, error: "Agent not found" },
        { status: 404 }
      )
    }

    if (targetAgent.isDefault) {
      return NextResponse.json(
        { success: false, error: "Cannot reset default agent" },
        { status: 403 }
      )
    }

    // Get default agent for reference
    const defaultAgent = await prisma.aIAgent.findFirst({
      where: { isDefault: true },
      include: {
        categoryPrompts: true,
        technicalConfig: true,
        writingInstructions: true,
      }
    })

    if (!defaultAgent) {
      return NextResponse.json(
        { success: false, error: "Default agent not found" },
        { status: 404 }
      )
    }

    // Reset using transaction to ensure consistency
    await prisma.$transaction(async (tx) => {
      if (resetType === "all" || resetType === "prompts") {
        // Delete existing prompts
        await tx.categoryPrompt.deleteMany({
          where: { agentId: resolvedParams.id }
        })

        // Copy default prompts
        if (defaultAgent.categoryPrompts.length > 0) {
          await tx.categoryPrompt.createMany({
            data: defaultAgent.categoryPrompts.map(prompt => ({
              agentId: resolvedParams.id,
              category: prompt.category,
              name: prompt.name,
              icon: prompt.icon,
              description: prompt.description,
              prompt: prompt.prompt,
              keyPoints: prompt.keyPoints,
              tone: prompt.tone,
              focus: prompt.focus,
              isDefault: false,
            }))
          })
        }
      }

      if (resetType === "all" || resetType === "config") {
        // Delete existing config
        await tx.technicalConfig.deleteMany({
          where: { agentId: resolvedParams.id }
        })

        // Copy default config
        if (defaultAgent.technicalConfig) {
          await tx.technicalConfig.create({
            data: {
              agentId: resolvedParams.id,
              model: defaultAgent.technicalConfig.model,
              temperature: defaultAgent.technicalConfig.temperature,
              maxTokens: defaultAgent.technicalConfig.maxTokens,
              responseFormat: defaultAgent.technicalConfig.responseFormat,
              isDefault: false,
            }
          })
        }
      }

      if (resetType === "all" || resetType === "instructions") {
        // Delete existing instructions
        await tx.writingInstructions.deleteMany({
          where: { agentId: resolvedParams.id }
        })

        // Copy default instructions
        if (defaultAgent.writingInstructions) {
          await tx.writingInstructions.create({
            data: {
              agentId: resolvedParams.id,
              userPromptTemplate: defaultAgent.writingInstructions.userPromptTemplate,
              contentRequirements: defaultAgent.writingInstructions.contentRequirements,
              languageGuidelines: defaultAgent.writingInstructions.languageGuidelines,
              seoOptimization: defaultAgent.writingInstructions.seoOptimization,
              outputFormat: defaultAgent.writingInstructions.outputFormat,
              isDefault: false,
            }
          })
        }
      }
    })

    // Fetch the updated agent
    const updatedAgent = await prisma.aIAgent.findUnique({
      where: { id: resolvedParams.id },
      include: {
        categoryPrompts: true,
        technicalConfig: true,
        writingInstructions: true,
      }
    })

    const resetMessages = {
      all: "Agent completely reset to defaults",
      prompts: "Category prompts reset to defaults",
      config: "Technical configuration reset to defaults",
      instructions: "Writing instructions reset to defaults",
    }

    return NextResponse.json({
      success: true,
      data: updatedAgent,
      message: resetMessages[resetType]
    })

  } catch (error) {
    console.error("Error resetting agent:", error)

    if (error instanceof Error && "issues" in error) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: "Failed to reset agent" },
      { status: 500 }
    )
  }
}