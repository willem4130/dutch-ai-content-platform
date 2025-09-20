import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import {
  CreateCategoryPromptSchema,
  parseCommaSeparated
} from "@/lib/validations/ai-agents"

const prisma = new PrismaClient()

// GET /api/agents/[id]/prompts - Get all prompts for an agent
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params
    const prompts = await prisma.categoryPrompt.findMany({
      where: { agentId: resolvedParams.id },
      orderBy: { category: "asc" }
    })

    // Parse comma-separated fields for easier frontend consumption
    const enrichedPrompts = prompts.map(prompt => ({
      ...prompt,
      keyPointsArray: parseCommaSeparated(prompt.keyPoints),
    }))

    return NextResponse.json({
      success: true,
      data: enrichedPrompts,
      count: prompts.length
    })

  } catch (error) {
    console.error("Error fetching prompts:", error)
    return NextResponse.json(
      { success: false, error: "Failed to fetch prompts" },
      { status: 500 }
    )
  }
}

// POST /api/agents/[id]/prompts - Create new prompt for agent
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json()
    const resolvedParams = await params
    const validatedData = CreateCategoryPromptSchema.parse({
      ...body,
      agentId: resolvedParams.id
    })

    // Check if agent exists
    const agent = await prisma.aIAgent.findUnique({
      where: { id: resolvedParams.id }
    })

    if (!agent) {
      return NextResponse.json(
        { success: false, error: "Agent not found" },
        { status: 404 }
      )
    }

    const prompt = await prisma.categoryPrompt.create({
      data: validatedData
    })

    return NextResponse.json({
      success: true,
      data: {
        ...prompt,
        keyPointsArray: parseCommaSeparated(prompt.keyPoints),
      },
      message: "Prompt created successfully"
    }, { status: 201 })

  } catch (error) {
    console.error("Error creating prompt:", error)

    if (error instanceof Error && "issues" in error) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: "Failed to create prompt" },
      { status: 500 }
    )
  }
}