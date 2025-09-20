import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiSuccess, apiError, validateRequest } from "@/lib/api-utils"
import { updateContentSchema } from "@/lib/validation-schemas"

// GET /api/content/[id] - Get specific content
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const content = await prisma.content.findUnique({
      where: { id },
      include: {
        brief: true,
        approvalFlows: {
          orderBy: { stepNumber: "asc" },
        },
        mediaAssets: {
          orderBy: { createdAt: "desc" },
        },
        campaigns: {
          include: {
            campaign: {
              select: {
                id: true,
                name: true,
                status: true,
                startDate: true,
                endDate: true,
              },
            },
          },
        },
      },
    })

    if (!content) {
      return apiError("Content not found", 404)
    }

    return apiSuccess(content)
  } catch (error) {
    console.error("Error fetching content:", error)
    return apiError("Failed to fetch content", 500)
  }
}

// PUT /api/content/[id] - Update content
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const validation = await validateRequest(request, updateContentSchema)

    if (!validation.success) {
      return apiError(validation.error, 400)
    }

    const existingContent = await prisma.content.findUnique({
      where: { id },
    })

    if (!existingContent) {
      return apiError("Content not found", 404)
    }

    // If briefId is being updated, verify the new brief exists
    if (validation.data.briefId && validation.data.briefId !== existingContent.briefId) {
      const brief = await prisma.contentBrief.findUnique({
        where: { id: validation.data.briefId },
      })

      if (!brief) {
        return apiError("Content brief not found", 404)
      }
    }

    // Increment version if content is being updated
    const updateData = {
      ...validation.data,
      ...(validation.data.content && { version: existingContent.version + 1 }),
    }

    const updatedContent = await prisma.content.update({
      where: { id },
      data: updateData,
      include: {
        brief: true,
        approvalFlows: {
          orderBy: { stepNumber: "asc" },
        },
        mediaAssets: {
          orderBy: { createdAt: "desc" },
        },
      },
    })

    return apiSuccess(updatedContent, "Content updated successfully")
  } catch (error) {
    console.error("Error updating content:", error)
    return apiError("Failed to update content", 500)
  }
}

// DELETE /api/content/[id] - Delete content
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const existingContent = await prisma.content.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            campaigns: true,
          },
        },
      },
    })

    if (!existingContent) {
      return apiError("Content not found", 404)
    }

    // Check if content is used in campaigns
    if (existingContent._count.campaigns > 0) {
      return apiError(
        "Cannot delete content that is part of active campaigns. Remove from campaigns first.",
        400
      )
    }

    await prisma.content.delete({
      where: { id },
    })

    return apiSuccess(null, "Content deleted successfully")
  } catch (error) {
    console.error("Error deleting content:", error)
    return apiError("Failed to delete content", 500)
  }
}

// PATCH /api/content/[id] - Update content status or specific fields
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { status, isTemplate } = body

    const existingContent = await prisma.content.findUnique({
      where: { id },
    })

    if (!existingContent) {
      return apiError("Content not found", 404)
    }

    const updateData: any = {}

    if (status && ["draft", "review", "approved", "published"].includes(status)) {
      updateData.status = status
    }

    if (typeof isTemplate === "boolean") {
      updateData.isTemplate = isTemplate
    }

    if (Object.keys(updateData).length === 0) {
      return apiError("No valid fields to update", 400)
    }

    const updatedContent = await prisma.content.update({
      where: { id },
      data: updateData,
    })

    return apiSuccess(updatedContent, "Content updated successfully")
  } catch (error) {
    console.error("Error updating content:", error)
    return apiError("Failed to update content", 500)
  }
}