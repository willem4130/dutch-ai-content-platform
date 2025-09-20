import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import {
  UpdateAIAgentSchema,
  parseCommaSeparated,
  joinCommaSeparated
} from "@/lib/validations/ai-agents"

const prisma = new PrismaClient()

// GET /api/agents/[id] - Get specific agent with full details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params
    const agent = await prisma.aIAgent.findUnique({
      where: { id: resolvedParams.id },
      include: {
        categoryPrompts: {
          orderBy: { category: "asc" }
        },
        technicalConfig: true,
        writingInstructions: true,
        company: {
          select: {
            id: true,
            name: true,
            subdomain: true,
          }
        },
        _count: {
          select: {
            generatedContent: true,
          }
        }
      }
    })

    if (!agent) {
      return NextResponse.json(
        { success: false, error: "Agent not found" },
        { status: 404 }
      )
    }

    // Parse comma-separated fields for easier frontend consumption
    const enrichedAgent = {
      ...agent,
      categoryPrompts: agent.categoryPrompts.map(prompt => ({
        ...prompt,
        keyPointsArray: parseCommaSeparated(prompt.keyPoints),
      })),
      writingInstructions: agent.writingInstructions ? {
        ...agent.writingInstructions,
        contentRequirementsArray: parseCommaSeparated(agent.writingInstructions.contentRequirements),
        languageGuidelinesArray: parseCommaSeparated(agent.writingInstructions.languageGuidelines),
        seoOptimizationArray: parseCommaSeparated(agent.writingInstructions.seoOptimization),
        outputFormatParsed: JSON.parse(agent.writingInstructions.outputFormat),
      } : null,
    }

    return NextResponse.json({
      success: true,
      data: enrichedAgent
    })

  } catch (error) {
    console.error("Error fetching agent:", error)
    return NextResponse.json(
      { success: false, error: "Failed to fetch agent" },
      { status: 500 }
    )
  }
}

// PUT /api/agents/[id] - Update agent
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json()
    const validatedData = UpdateAIAgentSchema.parse(body)
    const resolvedParams = await params

    // Check if agent exists
    const existingAgent = await prisma.aIAgent.findUnique({
      where: { id: resolvedParams.id }
    })

    if (!existingAgent) {
      return NextResponse.json(
        { success: false, error: "Agent not found" },
        { status: 404 }
      )
    }

    // Prevent modifying default agents unless explicitly allowed
    if (existingAgent.isDefault && !body.allowDefaultEdit) {
      return NextResponse.json(
        { success: false, error: "Cannot modify default agent" },
        { status: 403 }
      )
    }

    const updatedAgent = await prisma.aIAgent.update({
      where: { id: resolvedParams.id },
      data: validatedData,
      include: {
        categoryPrompts: true,
        technicalConfig: true,
        writingInstructions: true,
      }
    })

    return NextResponse.json({
      success: true,
      data: updatedAgent,
      message: "Agent updated successfully"
    })

  } catch (error) {
    console.error("Error updating agent:", error)

    if (error instanceof Error && "issues" in error) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: "Failed to update agent" },
      { status: 500 }
    )
  }
}

// DELETE /api/agents/[id] - Delete agent (soft delete)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params
    // Check if agent exists and is not default
    const existingAgent = await prisma.aIAgent.findUnique({
      where: { id: resolvedParams.id }
    })

    if (!existingAgent) {
      return NextResponse.json(
        { success: false, error: "Agent not found" },
        { status: 404 }
      )
    }

    if (existingAgent.isDefault) {
      return NextResponse.json(
        { success: false, error: "Cannot delete default agent" },
        { status: 403 }
      )
    }

    // Soft delete by setting isActive to false
    await prisma.aIAgent.update({
      where: { id: resolvedParams.id },
      data: { isActive: false }
    })

    return NextResponse.json({
      success: true,
      message: "Agent deleted successfully"
    })

  } catch (error) {
    console.error("Error deleting agent:", error)
    return NextResponse.json(
      { success: false, error: "Failed to delete agent" },
      { status: 500 }
    )
  }
}