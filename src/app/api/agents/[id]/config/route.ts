import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { z } from "zod"

const prisma = new PrismaClient()

// Validation schema for technical configuration
const TechnicalConfigUpdateSchema = z.object({
  model: z.enum(["gpt-4o", "gpt-4-turbo", "gpt-3.5-turbo"]).optional(),
  temperature: z.number().min(0).max(1).optional(),
  maxTokens: z.number().min(100).max(4000).optional(),
  responseFormat: z.enum(["json_object", "text"]).optional()
})

// GET /api/agents/[id]/config - Get technical configuration
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params

    const config = await prisma.technicalConfig.findUnique({
      where: { agentId: resolvedParams.id }
    })

    if (!config) {
      return NextResponse.json(
        { success: false, error: "Technical configuration not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: config
    })

  } catch (error) {
    console.error("Error fetching technical config:", error)
    return NextResponse.json(
      { success: false, error: "Failed to fetch technical configuration" },
      { status: 500 }
    )
  }
}

// PUT /api/agents/[id]/config - Update technical configuration
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json()
    const resolvedParams = await params
    const validatedData = TechnicalConfigUpdateSchema.parse(body)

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

    // Check if config exists, if not create it
    const existingConfig = await prisma.technicalConfig.findUnique({
      where: { agentId: resolvedParams.id }
    })

    let updatedConfig
    if (existingConfig) {
      updatedConfig = await prisma.technicalConfig.update({
        where: { agentId: resolvedParams.id },
        data: validatedData
      })
    } else {
      // Create new config with defaults
      updatedConfig = await prisma.technicalConfig.create({
        data: {
          agentId: resolvedParams.id,
          model: validatedData.model || "gpt-4o",
          temperature: validatedData.temperature ?? 0.7,
          maxTokens: validatedData.maxTokens || 2000,
          responseFormat: validatedData.responseFormat || "json_object",
          isDefault: false
        }
      })
    }

    return NextResponse.json({
      success: true,
      data: updatedConfig,
      message: "Technical configuration updated successfully"
    })

  } catch (error) {
    console.error("Error updating technical config:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation error",
          details: error.errors
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: "Failed to update technical configuration" },
      { status: 500 }
    )
  }
}