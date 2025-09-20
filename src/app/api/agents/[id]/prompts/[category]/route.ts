import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import {
  UpdateCategoryPromptSchema,
  parseCommaSeparated,
  joinCommaSeparated
} from "@/lib/validations/ai-agents"

const prisma = new PrismaClient()

// GET /api/agents/[id]/prompts/[category] - Get specific category prompt
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; category: string }> }
) {
  try {
    const resolvedParams = await params
    const prompt = await prisma.categoryPrompt.findUnique({
      where: {
        agentId_category: {
          agentId: resolvedParams.id,
          category: decodeURIComponent(resolvedParams.category)
        }
      }
    })

    if (!prompt) {
      return NextResponse.json(
        { success: false, error: "Prompt not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        ...prompt,
        keyPointsArray: parseCommaSeparated(prompt.keyPoints),
      }
    })

  } catch (error) {
    console.error("Error fetching prompt:", error)
    return NextResponse.json(
      { success: false, error: "Failed to fetch prompt" },
      { status: 500 }
    )
  }
}

// PUT /api/agents/[id]/prompts/[category] - Update specific category prompt
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; category: string }> }
) {
  try {
    const body = await request.json()
    const resolvedParams = await params

    // Convert keyPointsArray back to comma-separated string if provided
    if (body.keyPointsArray && Array.isArray(body.keyPointsArray)) {
      body.keyPoints = joinCommaSeparated(body.keyPointsArray)
      delete body.keyPointsArray
    }

    const validatedData = UpdateCategoryPromptSchema.parse(body)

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

    const updatedPrompt = await prisma.categoryPrompt.update({
      where: {
        agentId_category: {
          agentId: resolvedParams.id,
          category: category
        }
      },
      data: validatedData
    })

    return NextResponse.json({
      success: true,
      data: {
        ...updatedPrompt,
        keyPointsArray: parseCommaSeparated(updatedPrompt.keyPoints),
      },
      message: "Prompt updated successfully"
    })

  } catch (error) {
    console.error("Error updating prompt:", error)

    if (error instanceof Error && "issues" in error) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: "Failed to update prompt" },
      { status: 500 }
    )
  }
}

// DELETE /api/agents/[id]/prompts/[category] - Delete specific category prompt
export async function DELETE(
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

    // Prevent deleting default prompts
    if (existingPrompt.isDefault) {
      return NextResponse.json(
        { success: false, error: "Cannot delete default prompt" },
        { status: 403 }
      )
    }

    await prisma.categoryPrompt.delete({
      where: {
        agentId_category: {
          agentId: resolvedParams.id,
          category: category
        }
      }
    })

    return NextResponse.json({
      success: true,
      message: "Prompt deleted successfully"
    })

  } catch (error) {
    console.error("Error deleting prompt:", error)
    return NextResponse.json(
      { success: false, error: "Failed to delete prompt" },
      { status: 500 }
    )
  }
}