import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiSuccess, apiError, validateRequest } from "@/lib/api-utils"
import { createMediaAssetSchema } from "@/lib/validation-schemas"

// GET /api/media-assets - List media assets with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const briefId = searchParams.get("briefId")
    const contentId = searchParams.get("contentId")
    const campaignId = searchParams.get("campaignId")
    const fileType = searchParams.get("fileType")
    const usage = searchParams.get("usage")
    const status = searchParams.get("status")
    const tags = searchParams.get("tags")?.split(",").filter(Boolean)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")

    const skip = (page - 1) * limit

    const where = {
      ...(briefId && { briefId }),
      ...(contentId && { contentId }),
      ...(campaignId && { campaignId }),
      ...(fileType && { fileType }),
      ...(usage && { usage }),
      ...(status && { status }),
      ...(tags && tags.length > 0 && {
        tags: {
          hasSome: tags,
        },
      }),
    }

    const [mediaAssets, total] = await Promise.all([
      prisma.mediaAsset.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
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
      }),
      prisma.mediaAsset.count({ where }),
    ])

    return apiSuccess({
      mediaAssets,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching media assets:", error)
    return apiError("Failed to fetch media assets", 500)
  }
}

// POST /api/media-assets - Create new media asset
export async function POST(request: NextRequest) {
  try {
    const validation = await validateRequest(request, createMediaAssetSchema)

    if (!validation.success) {
      return apiError(validation.error, 400)
    }

    // Verify related entities exist
    if (validation.data.briefId) {
      const brief = await prisma.contentBrief.findUnique({
        where: { id: validation.data.briefId },
      })
      if (!brief) {
        return apiError("Content brief not found", 404)
      }
    }

    if (validation.data.contentId) {
      const content = await prisma.content.findUnique({
        where: { id: validation.data.contentId },
      })
      if (!content) {
        return apiError("Content not found", 404)
      }
    }

    if (validation.data.campaignId) {
      const campaign = await prisma.campaign.findUnique({
        where: { id: validation.data.campaignId },
      })
      if (!campaign) {
        return apiError("Campaign not found", 404)
      }
    }

    const mediaAsset = await prisma.mediaAsset.create({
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

    return apiSuccess(mediaAsset, "Media asset created successfully")
  } catch (error) {
    console.error("Error creating media asset:", error)
    return apiError("Failed to create media asset", 500)
  }
}