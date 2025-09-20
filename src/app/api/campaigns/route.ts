import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiSuccess, apiError, validateRequest } from "@/lib/api-utils"
import { createCampaignSchema, campaignFilterSchema } from "@/lib/validation-schemas"

// GET /api/campaigns - List all campaigns with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // Parse query parameters
    const filterParams = {
      briefId: searchParams.get("briefId") || undefined,
      status: searchParams.get("status") || undefined,
      targetMarket: searchParams.get("targetMarket") || undefined,
      startDate: searchParams.get("startDate") || undefined,
      endDate: searchParams.get("endDate") || undefined,
      page: parseInt(searchParams.get("page") || "1"),
      limit: parseInt(searchParams.get("limit") || "20"),
    }

    const validation = campaignFilterSchema.safeParse(filterParams)
    if (!validation.success) {
      return apiError("Invalid filter parameters", 400)
    }

    const { page, limit, startDate, endDate, ...filters } = validation.data
    const skip = (page - 1) * limit

    // Build where clause
    const where = {
      ...Object.fromEntries(
        Object.entries(filters).filter(([_, value]) => value !== undefined)
      ),
      ...(startDate && { startDate: { gte: startDate } }),
      ...(endDate && { endDate: { lte: endDate } }),
    }

    const [campaigns, total] = await Promise.all([
      prisma.campaign.findMany({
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
          _count: {
            select: {
              contents: true,
              mediaAssets: true,
            },
          },
        },
      }),
      prisma.campaign.count({ where }),
    ])

    return apiSuccess({
      campaigns,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching campaigns:", error)
    return apiError("Failed to fetch campaigns", 500)
  }
}

// POST /api/campaigns - Create new campaign
export async function POST(request: NextRequest) {
  try {
    const validation = await validateRequest(request, createCampaignSchema)

    if (!validation.success) {
      return apiError(validation.error, 400)
    }

    // Verify the brief exists if briefId is provided
    if (validation.data.briefId) {
      const brief = await prisma.contentBrief.findUnique({
        where: { id: validation.data.briefId },
      })

      if (!brief) {
        return apiError("Content brief not found", 404)
      }
    }

    // Validate date logic
    if (validation.data.endDate && validation.data.startDate >= validation.data.endDate) {
      return apiError("End date must be after start date", 400)
    }

    const campaign = await prisma.campaign.create({
      data: validation.data,
      include: {
        brief: {
          select: {
            id: true,
            title: true,
            businessType: true,
          },
        },
        _count: {
          select: {
            contents: true,
            mediaAssets: true,
          },
        },
      },
    })

    return apiSuccess(campaign, "Campaign created successfully")
  } catch (error) {
    console.error("Error creating campaign:", error)
    return apiError("Failed to create campaign", 500)
  }
}