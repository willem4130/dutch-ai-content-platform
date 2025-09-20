import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import {
  CreateAIAgentSchema,
  UpdateAIAgentSchema,
  parseCommaSeparated,
  joinCommaSeparated
} from "@/lib/validations/ai-agents"

const prisma = new PrismaClient()

// GET /api/agents - List all agents
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const companyId = searchParams.get("companyId")
    const includeDefault = searchParams.get("includeDefault") === "true"

    const agents = await prisma.aIAgent.findMany({
      where: {
        AND: [
          { isActive: true },
          companyId ? { companyId } : {},
          includeDefault ? {} : { isDefault: false }
        ]
      },
      include: {
        categoryPrompts: {
          select: {
            category: true,
            name: true,
            icon: true,
          }
        },
        technicalConfig: {
          select: {
            model: true,
            temperature: true,
          }
        },
        _count: {
          select: {
            categoryPrompts: true,
            generatedContent: true,
          }
        }
      },
      orderBy: [
        { isDefault: "desc" },
        { createdAt: "desc" }
      ]
    })

    return NextResponse.json({
      success: true,
      data: agents,
      count: agents.length
    })

  } catch (error) {
    console.error("Error fetching agents:", error)
    return NextResponse.json(
      { success: false, error: "Failed to fetch agents" },
      { status: 500 }
    )
  }
}

// POST /api/agents - Create new agent
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = CreateAIAgentSchema.parse(body)

    const agent = await prisma.aIAgent.create({
      data: validatedData,
      include: {
        categoryPrompts: true,
        technicalConfig: true,
        writingInstructions: true,
      }
    })

    return NextResponse.json({
      success: true,
      data: agent,
      message: "Agent created successfully"
    }, { status: 201 })

  } catch (error) {
    console.error("Error creating agent:", error)

    if (error instanceof Error && "issues" in error) {
      return NextResponse.json(
        { success: false, error: "Validation error", details: error.issues },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: "Failed to create agent" },
      { status: 500 }
    )
  }
}