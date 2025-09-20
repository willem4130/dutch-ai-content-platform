import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiSuccess, apiError, validateRequest } from "@/lib/api-utils"
import { createContentSchema, contentFilterSchema } from "@/lib/validation-schemas"

// GET /api/content - List all content with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // Parse query parameters
    const filterParams = {
      briefId: searchParams.get("briefId") || undefined,
      contentType: searchParams.get("contentType") || undefined,
      platform: searchParams.get("platform") || undefined,
      language: searchParams.get("language") || undefined,
      status: searchParams.get("status") || undefined,
      tone: searchParams.get("tone") || undefined,
      isTemplate: searchParams.get("isTemplate") === "true" ? true : searchParams.get("isTemplate") === "false" ? false : undefined,
      page: parseInt(searchParams.get("page") || "1"),
      limit: parseInt(searchParams.get("limit") || "20"),
    }

    const validation = contentFilterSchema.safeParse(filterParams)
    if (!validation.success) {
      return apiError("Invalid filter parameters", 400)
    }

    const { page, limit, ...filters } = validation.data
    const skip = (page - 1) * limit

    // Build where clause
    const where = Object.fromEntries(
      Object.entries(filters).filter(([_, value]) => value !== undefined)
    )

    const [contents, total] = await Promise.all([
      prisma.content.findMany({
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
              approvalFlows: true,
              mediaAssets: true,
              campaigns: true,
            },
          },
        },
      }),
      prisma.content.count({ where }),
    ])

    return apiSuccess({
      contents,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching content:", error)
    return apiError("Failed to fetch content", 500)
  }
}

// POST /api/content - Create new content manually
export async function POST(request: NextRequest) {
  try {
    const validation = await validateRequest(request, createContentSchema)

    if (!validation.success) {
      return apiError(validation.error, 400)
    }

    // Verify the brief exists
    const brief = await prisma.contentBrief.findUnique({
      where: { id: validation.data.briefId },
    })

    if (!brief) {
      return apiError("Content brief not found", 404)
    }

    const content = await prisma.content.create({
      data: validation.data,
      include: {
        brief: {
          select: {
            id: true,
            title: true,
            businessType: true,
            tone: true,
            language: true,
          },
        },
        _count: {
          select: {
            approvalFlows: true,
            mediaAssets: true,
            campaigns: true,
          },
        },
      },
    })

    return apiSuccess(content, "Content created successfully")
  } catch (error) {
    console.error("Error creating content:", error)
    return apiError("Failed to create content", 500)
  }
}