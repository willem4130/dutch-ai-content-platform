import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { DuplicateAgentRequestSchema } from "@/lib/validations/ai-agents"

const prisma = new PrismaClient()

// POST /api/agents/[id]/duplicate - Duplicate an agent
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json()
    const { name, description, copyPrompts, copyConfig, copyInstructions } =
      DuplicateAgentRequestSchema.parse(body)

    const resolvedParams = await params

    // Check if source agent exists
    const sourceAgent = await prisma.aIAgent.findUnique({
      where: { id: resolvedParams.id },
      include: {
        categoryPrompts: true,
        technicalConfig: true,
        writingInstructions: true,
      }
    })

    if (!sourceAgent) {
      return NextResponse.json(
        { success: false, error: "Source agent not found" },
        { status: 404 }
      )
    }

    // Create new agent using transaction to ensure consistency
    const newAgent = await prisma.$transaction(async (tx) => {
      // Create the base agent
      const agent = await tx.aIAgent.create({
        data: {
          name,
          description: description || `Copy of ${sourceAgent.name}`,
          companyId: sourceAgent.companyId,
          isDefault: false,
          isActive: true,
        }
      })

      // Copy category prompts if requested
      if (copyPrompts && sourceAgent.categoryPrompts.length > 0) {
        await tx.categoryPrompt.createMany({
          data: sourceAgent.categoryPrompts.map(prompt => ({
            agentId: agent.id,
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

      // Copy technical configuration if requested
      if (copyConfig && sourceAgent.technicalConfig) {
        await tx.technicalConfig.create({
          data: {
            agentId: agent.id,
            model: sourceAgent.technicalConfig.model,
            temperature: sourceAgent.technicalConfig.temperature,
            maxTokens: sourceAgent.technicalConfig.maxTokens,
            responseFormat: sourceAgent.technicalConfig.responseFormat,
            isDefault: false,
          }
        })
      }

      // Copy writing instructions if requested
      if (copyInstructions && sourceAgent.writingInstructions) {
        await tx.writingInstructions.create({
          data: {
            agentId: agent.id,
            userPromptTemplate: sourceAgent.writingInstructions.userPromptTemplate,
            contentRequirements: sourceAgent.writingInstructions.contentRequirements,
            languageGuidelines: sourceAgent.writingInstructions.languageGuidelines,
            seoOptimization: sourceAgent.writingInstructions.seoOptimization,
            outputFormat: sourceAgent.writingInstructions.outputFormat,
            isDefault: false,
          }
        })
      }

      return agent
    })

    // Fetch the complete created agent
    const completeAgent = await prisma.aIAgent.findUnique({
      where: { id: newAgent.id },
      include: {
        categoryPrompts: true,
        technicalConfig: true,
        writingInstructions: true,
      }
    })

    return NextResponse.json({
      success: true,
      data: completeAgent,
      message: `Agent duplicated successfully. Copied: ${[
        copyPrompts && "prompts",
        copyConfig && "configuration",
        copyInstructions && "instructions"
      ].filter(Boolean).join(", ")}`
    }, { status: 201 })

  } catch (error) {
    console.error("Error duplicating agent:", error)

    if (error instanceof Error && "issues" in error) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: "Failed to duplicate agent" },
      { status: 500 }
    )
  }
}