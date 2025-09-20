import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// POST /api/agents/[id]/prompts/[category]/reset - Reset specific category prompt to defaults
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; category: string }> }
) {
  try {
    const resolvedParams = await params
    const category = decodeURIComponent(resolvedParams.category)

    // Check if prompt exists
    const existingPrompt = await prisma.categoryPrompt.findUnique({
      where: {
        agentId_category: {
          agentId: resolvedParams.id,
          category: category
        }
      }
    })

    if (!existingPrompt) {
      return NextResponse.json(
        { success: false, error: "Prompt not found" },
        { status: 404 }
      )
    }

    // Get the default prompt data
    const defaultAgent = await prisma.aIAgent.findFirst({
      where: { isDefault: true },
      include: {
        categoryPrompts: {
          where: { category: category }
        }
      }
    })

    const defaultPrompt = defaultAgent?.categoryPrompts[0]

    if (!defaultPrompt) {
      return NextResponse.json(
        { success: false, error: "Default prompt not found" },
        { status: 404 }
      )
    }

    // Reset to default values
    const resetPrompt = await prisma.categoryPrompt.update({
      where: {
        agentId_category: {
          agentId: resolvedParams.id,
          category: category
        }
      },
      data: {
        prompt: defaultPrompt.prompt,
        keyPoints: defaultPrompt.keyPoints,
        tone: defaultPrompt.tone,
        focus: defaultPrompt.focus,
        description: defaultPrompt.description
      }
    })

    return NextResponse.json({
      success: true,
      data: {
        ...resetPrompt,
        keyPointsArray: resetPrompt.keyPoints.split(", ").filter(p => p.trim())
      },
      message: "Prompt reset to defaults successfully"
    })

  } catch (error) {
    console.error("Error resetting prompt:", error)
    return NextResponse.json(
      { success: false, error: "Failed to reset prompt" },
      { status: 500 }
    )
  }
}