import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiSuccess, apiError, validateRequest } from "@/lib/api-utils"
import { updateMediaAssetSchema } from "@/lib/validation-schemas"

// GET /api/media-assets/[id] - Get specific media asset
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const mediaAsset = await prisma.mediaAsset.findUnique({
      where: { id },
      include: {
        brief: {
          select: {
            id: true,
            title: true,
            businessType: true,
            language: true,
          },
        },
        content: {
          select: {
            id: true,
            title: true,
            contentType: true,
            status: true,
          },
        },
        campaign: {
          select: {
            id: true,
            name: true,
            status: true,
            platforms: true,
          },
        },
      },
    })

    if (!mediaAsset) {
      return apiError("Media asset not found", 404)
    }

    return apiSuccess(mediaAsset)
  } catch (error) {
    console.error("Error fetching media asset:", error)
    return apiError("Failed to fetch media asset", 500)
  }
}

// PUT /api/media-assets/[id] - Update media asset
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const validation = await validateRequest(request, updateMediaAssetSchema)

    if (!validation.success) {
      return apiError(validation.error, 400)
    }

    const existingAsset = await prisma.mediaAsset.findUnique({
      where: { id },
    })

    if (!existingAsset) {
      return apiError("Media asset not found", 404)
    }

    // Verify related entities exist if they're being updated
    if (validation.data.briefId && validation.data.briefId !== existingAsset.briefId) {
      const brief = await prisma.contentBrief.findUnique({
        where: { id: validation.data.briefId },
      })
      if (!brief) {
        return apiError("Content brief not found", 404)
      }
    }

    if (validation.data.contentId && validation.data.contentId !== existingAsset.contentId) {
      const content = await prisma.content.findUnique({
        where: { id: validation.data.contentId },
      })
      if (!content) {
        return apiError("Content not found", 404)
      }
    }

    if (validation.data.campaignId && validation.data.campaignId !== existingAsset.campaignId) {
      const campaign = await prisma.campaign.findUnique({
        where: { id: validation.data.campaignId },
      })
      if (!campaign) {
        return apiError("Campaign not found", 404)
      }
    }

    const updatedAsset = await prisma.mediaAsset.update({
      where: { id },
      data: validation.data,
      include: {
        brief: {
          select: {
            id: true,
            title: true,
            businessType: true,
          },
        },
        content: {
          select: {
            id: true,
            title: true,
            contentType: true,
          },
        },
        campaign: {
          select: {
            id: true,
            name: true,
            status: true,
          },
        },
      },
    })

    return apiSuccess(updatedAsset, "Media asset updated successfully")
  } catch (error) {
    console.error("Error updating media asset:", error)
    return apiError("Failed to update media asset", 500)
  }
}

// DELETE /api/media-assets/[id] - Delete media asset
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const existingAsset = await prisma.mediaAsset.findUnique({
      where: { id },
    })

    if (!existingAsset) {
      return apiError("Media asset not found", 404)
    }

    await prisma.mediaAsset.delete({
      where: { id },
    })

    return apiSuccess(null, "Media asset deleted successfully")
  } catch (error) {
    console.error("Error deleting media asset:", error)
    return apiError("Failed to delete media asset", 500)
  }
}

// PATCH /api/media-assets/[id] - Update media asset status or tags
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { status, tags, altText, description } = body

    const existingAsset = await prisma.mediaAsset.findUnique({
      where: { id },
    })

    if (!existingAsset) {
      return apiError("Media asset not found", 404)
    }

    const updateData: any = {}

    if (status && ["active", "archived", "deleted"].includes(status)) {
      updateData.status = status
    }

    if (Array.isArray(tags)) {
      updateData.tags = tags
    }

    if (typeof altText === "string") {
      updateData.altText = altText
    }

    if (typeof description === "string") {
      updateData.description = description
    }

    if (Object.keys(updateData).length === 0) {
      return apiError("No valid fields to update", 400)
    }

    const updatedAsset = await prisma.mediaAsset.update({
      where: { id },
      data: updateData,
    })

    return apiSuccess(updatedAsset, "Media asset updated successfully")
  } catch (error) {
    console.error("Error updating media asset:", error)
    return apiError("Failed to update media asset", 500)
  }
}