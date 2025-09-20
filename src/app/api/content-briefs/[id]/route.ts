import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiSuccess, apiError, validateRequest } from "@/lib/api-utils"
import { updateContentBriefSchema } from "@/lib/validation-schemas"

// GET /api/content-briefs/[id] - Get a specific content brief
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const brief = await prisma.contentBrief.findUnique({
      where: { id },
      include: {
        contents: {
          orderBy: { createdAt: "desc" },
          include: {
            _count: {
              select: {
                approvalFlows: true,
                mediaAssets: true,
              },
            },
          },
        },
        campaigns: {
          orderBy: { createdAt: "desc" },
        },
        mediaAssets: {
          orderBy: { createdAt: "desc" },
        },
      },
    })

    if (!brief) {
      return apiError("Content brief not found", 404)
    }

    return apiSuccess(brief)
  } catch (error) {
    console.error("Error fetching content brief:", error)
    return apiError("Failed to fetch content brief", 500)
  }
}

// PUT /api/content-briefs/[id] - Update a content brief
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const validation = await validateRequest(request, updateContentBriefSchema)

    if (!validation.success) {
      return apiError(validation.error, 400)
    }

    const existingBrief = await prisma.contentBrief.findUnique({
      where: { id },
    })

    if (!existingBrief) {
      return apiError("Content brief not found", 404)
    }

    const updatedBrief = await prisma.contentBrief.update({
      where: { id },
      data: validation.data,
      include: {
        contents: {
          orderBy: { createdAt: "desc" },
        },
        campaigns: {
          orderBy: { createdAt: "desc" },
        },
        mediaAssets: {
          orderBy: { createdAt: "desc" },
        },
      },
    })

    return apiSuccess(updatedBrief, "Content brief updated successfully")
  } catch (error) {
    console.error("Error updating content brief:", error)
    return apiError("Failed to update content brief", 500)
  }
}

// DELETE /api/content-briefs/[id] - Delete a content brief
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const existingBrief = await prisma.contentBrief.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            contents: true,
            campaigns: true,
          },
        },
      },
    })

    if (!existingBrief) {
      return apiError("Content brief not found", 404)
    }

    // Check if there are related contents or campaigns
    if (existingBrief._count.contents > 0 || existingBrief._count.campaigns > 0) {
      return apiError(
        "Cannot delete content brief with associated contents or campaigns. Archive it instead.",
        400
      )
    }

    await prisma.contentBrief.delete({
      where: { id },
    })

    return apiSuccess(null, "Content brief deleted successfully")
  } catch (error) {
    console.error("Error deleting content brief:", error)
    return apiError("Failed to delete content brief", 500)
  }
}

// PATCH /api/content-briefs/[id] - Archive/activate a content brief
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { status } = body

    if (!status || !["draft", "active", "archived"].includes(status)) {
      return apiError("Invalid status. Must be 'draft', 'active', or 'archived'", 400)
    }

    const existingBrief = await prisma.contentBrief.findUnique({
      where: { id },
    })

    if (!existingBrief) {
      return apiError("Content brief not found", 404)
    }

    const updatedBrief = await prisma.contentBrief.update({
      where: { id },
      data: { status },
    })

    return apiSuccess(updatedBrief, `Content brief ${status} successfully`)
  } catch (error) {
    console.error("Error updating content brief status:", error)
    return apiError("Failed to update content brief status", 500)
  }
}