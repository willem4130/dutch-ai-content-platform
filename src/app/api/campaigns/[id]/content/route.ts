import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiSuccess, apiError, validateRequest } from "@/lib/api-utils"
import { createCampaignContentSchema } from "@/lib/validation-schemas"

// GET /api/campaigns/[id]/content - Get all content for a specific campaign
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const campaign = await prisma.campaign.findUnique({
      where: { id },
    })

    if (!campaign) {
      return apiError("Campaign not found", 404)
    }

    const campaignContents = await prisma.campaignContent.findMany({
      where: { campaignId: id },
      include: {
        content: {
          include: {
            brief: {
              select: {
                id: true,
                title: true,
                businessType: true,
              },
            },
            mediaAssets: {
              select: {
                id: true,
                fileName: true,
                fileType: true,
                fileUrl: true,
                thumbnailUrl: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return apiSuccess({
      campaign: {
        id: campaign.id,
        name: campaign.name,
        status: campaign.status,
        platforms: campaign.platforms,
      },
      contents: campaignContents,
    })
  } catch (error) {
    console.error("Error fetching campaign content:", error)
    return apiError("Failed to fetch campaign content", 500)
  }
}

// POST /api/campaigns/[id]/content - Add content to campaign
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const validation = await validateRequest(request, createCampaignContentSchema as any)

    if (!validation.success) {
      return apiError(validation.error, 400)
    }

    const data = validation.data
    // Verify campaign exists
    const { id } = await params
    const campaign = await prisma.campaign.findUnique({
      where: { id },
    })

    if (!campaign) {
      return apiError("Campaign not found", 404)
    }

    // Verify content exists
    const content = await prisma.content.findUnique({
      where: { id: data.contentId },
    })

    if (!content) {
      return apiError("Content not found", 404)
    }

    // Check if content is already in campaign
    const existingCampaignContent = await prisma.campaignContent.findUnique({
      where: {
        campaignId_contentId: {
          campaignId: id,
          contentId: data.contentId,
        },
      },
    })

    if (existingCampaignContent) {
      return apiError("Content is already added to this campaign", 400)
    }

    const campaignContent = await prisma.campaignContent.create({
      data: {
        campaignId: id,
        contentId: data.contentId,
        scheduledAt: data.scheduledAt,
      },
      include: {
        content: {
          include: {
            brief: {
              select: {
                id: true,
                title: true,
                businessType: true,
              },
            },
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

    return apiSuccess(campaignContent, "Content added to campaign successfully")
  } catch (error) {
    console.error("Error adding content to campaign:", error)
    return apiError("Failed to add content to campaign", 500)
  }
}