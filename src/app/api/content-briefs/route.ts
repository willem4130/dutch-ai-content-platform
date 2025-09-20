import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiSuccess, apiError, validateRequest } from "@/lib/api-utils"
import { createContentBriefSchema } from "@/lib/validation-schemas"

// GET /api/content-briefs - List all content briefs
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    const status = searchParams.get("status")
    const businessType = searchParams.get("businessType")
    const contentType = searchParams.get("contentType")

    const skip = (page - 1) * limit

    const where = {
      ...(status && { status }),
      ...(businessType && { businessType }),
      ...(contentType && { contentType }),
    }

    const [briefs, total] = await Promise.all([
      prisma.contentBrief.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: {
              contents: true,
              campaigns: true,
              mediaAssets: true,
            },
          },
        },
      }),
      prisma.contentBrief.count({ where }),
    ])

    return apiSuccess({
      briefs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching content briefs:", error)
    return apiError("Failed to fetch content briefs", 500)
  }
}

// POST /api/content-briefs - Create a new content brief
export async function POST(request: NextRequest) {
  try {
    const validation = await validateRequest(request, createContentBriefSchema)

    if (!validation.success) {
      return apiError(validation.error, 400)
    }

    const brief = await prisma.contentBrief.create({
      data: validation.data,
      include: {
        _count: {
          select: {
            contents: true,
            campaigns: true,
            mediaAssets: true,
          },
        },
      },
    })

    return apiSuccess(brief, "Content brief created successfully")
  } catch (error) {
    console.error("Error creating content brief:", error)
    return apiError("Failed to create content brief", 500)
  }
}