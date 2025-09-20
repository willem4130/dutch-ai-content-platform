import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiSuccess, apiError, validateRequest } from "@/lib/api-utils"
import { createApprovalFlowSchema } from "@/lib/validation-schemas"

// GET /api/approval-flows - List approval flows with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const contentId = searchParams.get("contentId")
    const status = searchParams.get("status")
    const approverEmail = searchParams.get("approverEmail")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")

    const skip = (page - 1) * limit

    const where = {
      ...(contentId && { contentId }),
      ...(status && { status }),
      ...(approverEmail && { approverEmail }),
    }

    const [approvalFlows, total] = await Promise.all([
      prisma.approvalFlow.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ contentId: "desc" }, { stepNumber: "asc" }],
        include: {
          content: {
            select: {
              id: true,
              title: true,
              contentType: true,
              status: true,
              brief: {
                select: {
                  id: true,
                  title: true,
                  businessType: true,
                },
              },
            },
          },
        },
      }),
      prisma.approvalFlow.count({ where }),
    ])

    return apiSuccess({
      approvalFlows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching approval flows:", error)
    return apiError("Failed to fetch approval flows", 500)
  }
}

// POST /api/approval-flows - Create new approval flow step
export async function POST(request: NextRequest) {
  try {
    const validation = await validateRequest(request, createApprovalFlowSchema as any)

    if (!validation.success) {
      return apiError(validation.error, 400)
    }

    const data = validation.data
    // Verify content exists
    const content = await prisma.content.findUnique({
      where: { id: data.contentId },
    })

    if (!content) {
      return apiError("Content not found", 404)
    }

    // Check if step number already exists for this content
    const existingStep = await prisma.approvalFlow.findUnique({
      where: {
        contentId_stepNumber: {
          contentId: data.contentId,
          stepNumber: data.stepNumber,
        },
      },
    })

    if (existingStep) {
      return apiError(
        `Step ${data.stepNumber} already exists for this content`,
        400
      )
    }

    const approvalFlow = await prisma.approvalFlow.create({
      data,
      include: {
        content: {
          select: {
            id: true,
            title: true,
            contentType: true,
            status: true,
          },
        },
      },
    })

    return apiSuccess(approvalFlow, "Approval flow step created successfully")
  } catch (error) {
    console.error("Error creating approval flow:", error)
    return apiError("Failed to create approval flow", 500)
  }
}