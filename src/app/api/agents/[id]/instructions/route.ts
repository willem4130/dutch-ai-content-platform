import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import { z } from "zod"

const prisma = new PrismaClient()

// Validation schema for writing instructions
const WritingInstructionsUpdateSchema = z.object({
  userPromptTemplate: z.string().min(10).optional(),
  contentRequirements: z.string().optional(),
  contentRequirementsArray: z.array(z.string()).optional(),
  languageGuidelines: z.string().optional(),
  languageGuidelinesArray: z.array(z.string()).optional(),
  seoOptimization: z.string().optional(),
  seoOptimizationArray: z.array(z.string()).optional(),
  outputFormat: z.string().optional()
})

// Helper function to join arrays
const joinArray = (arr: string[]) => arr.filter(item => item.trim()).join(", ")

// GET /api/agents/[id]/instructions - Get writing instructions
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params

    const instructions = await prisma.writingInstructions.findUnique({
      where: { agentId: resolvedParams.id }
    })

    if (!instructions) {
      return NextResponse.json(
        { success: false, error: "Writing instructions not found" },
        { status: 404 }
      )
    }

    // Parse arrays from comma-separated strings
    const instructionsWithArrays = {
      ...instructions,
      contentRequirementsArray: instructions.contentRequirements.split(", ").filter(item => item.trim()),
      languageGuidelinesArray: instructions.languageGuidelines.split(", ").filter(item => item.trim()),
      seoOptimizationArray: instructions.seoOptimization.split(", ").filter(item => item.trim()),
      outputFormatParsed: (() => {
        try {
          return JSON.parse(instructions.outputFormat)
        } catch {
          return instructions.outputFormat
        }
      })()
    }

    return NextResponse.json({
      success: true,
      data: instructionsWithArrays
    })

  } catch (error) {
    console.error("Error fetching writing instructions:", error)
    return NextResponse.json(
      { success: false, error: "Failed to fetch writing instructions" },
      { status: 500 }
    )
  }
}

// PUT /api/agents/[id]/instructions - Update writing instructions
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json()
    const resolvedParams = await params
    const validatedData = WritingInstructionsUpdateSchema.parse(body)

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

    // Convert arrays to comma-separated strings if provided
    const updateData: any = {}

    if (validatedData.userPromptTemplate !== undefined) {
      updateData.userPromptTemplate = validatedData.userPromptTemplate
    }

    if (validatedData.contentRequirementsArray) {
      updateData.contentRequirements = joinArray(validatedData.contentRequirementsArray)
    } else if (validatedData.contentRequirements !== undefined) {
      updateData.contentRequirements = validatedData.contentRequirements
    }

    if (validatedData.languageGuidelinesArray) {
      updateData.languageGuidelines = joinArray(validatedData.languageGuidelinesArray)
    } else if (validatedData.languageGuidelines !== undefined) {
      updateData.languageGuidelines = validatedData.languageGuidelines
    }

    if (validatedData.seoOptimizationArray) {
      updateData.seoOptimization = joinArray(validatedData.seoOptimizationArray)
    } else if (validatedData.seoOptimization !== undefined) {
      updateData.seoOptimization = validatedData.seoOptimization
    }

    if (validatedData.outputFormat !== undefined) {
      updateData.outputFormat = validatedData.outputFormat
    }

    // Check if instructions exist, if not create them
    const existingInstructions = await prisma.writingInstructions.findUnique({
      where: { agentId: resolvedParams.id }
    })

    let updatedInstructions
    if (existingInstructions) {
      updatedInstructions = await prisma.writingInstructions.update({
        where: { agentId: resolvedParams.id },
        data: updateData
      })
    } else {
      // Create new instructions with defaults
      updatedInstructions = await prisma.writingInstructions.create({
        data: {
          agentId: resolvedParams.id,
          userPromptTemplate: updateData.userPromptTemplate || "Onderwerp: {topic}\n{extraInfo}",
          contentRequirements: updateData.contentRequirements || "300-500 woorden",
          languageGuidelines: updateData.languageGuidelines || "Vloeiend Nederlands",
          seoOptimization: updateData.seoOptimization || "SEO-geoptimaliseerd",
          outputFormat: updateData.outputFormat || '{"title": "Title", "content": "Content"}',
          isDefault: false
        }
      })
    }

    // Return with parsed arrays
    const instructionsWithArrays = {
      ...updatedInstructions,
      contentRequirementsArray: updatedInstructions.contentRequirements.split(", ").filter(item => item.trim()),
      languageGuidelinesArray: updatedInstructions.languageGuidelines.split(", ").filter(item => item.trim()),
      seoOptimizationArray: updatedInstructions.seoOptimization.split(", ").filter(item => item.trim()),
      outputFormatParsed: (() => {
        try {
          return JSON.parse(updatedInstructions.outputFormat)
        } catch {
          return updatedInstructions.outputFormat
        }
      })()
    }

    return NextResponse.json({
      success: true,
      data: instructionsWithArrays,
      message: "Writing instructions updated successfully"
    })

  } catch (error) {
    console.error("Error updating writing instructions:", error)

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
      { success: false, error: "Failed to update writing instructions" },
      { status: 500 }
    )
  }
}