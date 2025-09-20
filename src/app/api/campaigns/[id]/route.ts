import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiSuccess, apiError, validateRequest } from "@/lib/api-utils"
import { updateCampaignSchema } from "@/lib/validation-schemas"

// GET /api/campaigns/[id] - Get specific campaign
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        brief: true,
        contents: {
          include: {
            content: {
              select: {
                id: true,
                title: true,
                contentType: true,
                platform: true,
                status: true,
                wordCount: true,
                engagementScore: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        mediaAssets: {
          orderBy: { createdAt: "desc" },
        },
      },
    })

    if (!campaign) {
      return apiError("Campaign not found", 404)
    }

    return apiSuccess(campaign)
  } catch (error) {
    console.error("Error fetching campaign:", error)
    return apiError("Failed to fetch campaign", 500)
  }
}

// PUT /api/campaigns/[id] - Update campaign
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const validation = await validateRequest(request, updateCampaignSchema)

    if (!validation.success) {
      return apiError(validation.error, 400)
    }

    const existingCampaign = await prisma.campaign.findUnique({
      where: { id },
    })

    if (!existingCampaign) {
      return apiError("Campaign not found", 404)
    }

    // Verify the brief exists if briefId is being updated
    if (validation.data.briefId && validation.data.briefId !== existingCampaign.briefId) {
      const brief = await prisma.contentBrief.findUnique({
        where: { id: validation.data.briefId },
      })

      if (!brief) {
        return apiError("Content brief not found", 404)
      }
    }

    // Validate date logic if dates are being updated
    const newStartDate = validation.data.startDate || existingCampaign.startDate
    const newEndDate = validation.data.endDate || existingCampaign.endDate

    if (newEndDate && newStartDate >= newEndDate) {
      return apiError("End date must be after start date", 400)
    }

    const updatedCampaign = await prisma.campaign.update({
      where: { id },
      data: validation.data,
      include: {
        brief: true,
        contents: {
          include: {
            content: {
              select: {
                id: true,
                title: true,
                contentType: true,
                platform: true,
                status: true,
              },
            },
          },
        },
        mediaAssets: true,
      },
    })

    return apiSuccess(updatedCampaign, "Campaign updated successfully")
  } catch (error) {
    console.error("Error updating campaign:", error)
    return apiError("Failed to update campaign", 500)
  }
}

// DELETE /api/campaigns/[id] - Delete campaign
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const existingCampaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            contents: true,
          },
        },
      },
    })

    if (!existingCampaign) {
      return apiError("Campaign not found", 404)
    }

    // Check if campaign is active and has content
    if (existingCampaign.status === "active" && existingCampaign._count.contents > 0) {
      return apiError(
        "Cannot delete active campaign with content. Pause the campaign first.",
        400
      )
    }

    await prisma.campaign.delete({
      where: { id },
    })

    return apiSuccess(null, "Campaign deleted successfully")
  } catch (error) {
    console.error("Error deleting campaign:", error)
    return apiError("Failed to delete campaign", 500)
  }
}

// PATCH /api/campaigns/[id] - Update campaign status
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { status, performance } = body

    const existingCampaign = await prisma.campaign.findUnique({
      where: { id },
    })

    if (!existingCampaign) {
      return apiError("Campaign not found", 404)
    }

    const updateData: any = {}

    if (status && ["planning", "active", "paused", "completed"].includes(status)) {
      // Validate status transitions
      const validTransitions: Record<string, string[]> = {
        planning: ["active", "paused"],
        active: ["paused", "completed"],
        paused: ["active", "completed"],
        completed: [], // Cannot transition from completed
      }

      if (!validTransitions[existingCampaign.status]?.includes(status)) {
        return apiError(
          `Cannot transition from ${existingCampaign.status} to ${status}`,
          400
        )
      }

      updateData.status = status
    }

    if (performance && typeof performance === "object") {
      updateData.performance = performance
    }

    if (Object.keys(updateData).length === 0) {
      return apiError("No valid fields to update", 400)
    }

    const updatedCampaign = await prisma.campaign.update({
      where: { id },
      data: updateData,
    })

    return apiSuccess(updatedCampaign, "Campaign updated successfully")
  } catch (error) {
    console.error("Error updating campaign:", error)
    return apiError("Failed to update campaign", 500)
  }
}