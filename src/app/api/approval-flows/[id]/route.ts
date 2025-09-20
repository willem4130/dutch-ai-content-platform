import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiSuccess, apiError, validateRequest } from "@/lib/api-utils"
import { updateApprovalFlowSchema } from "@/lib/validation-schemas"

// GET /api/approval-flows/[id] - Get specific approval flow
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const approvalFlow = await prisma.approvalFlow.findUnique({
      where: { id },
      include: {
        content: {
          include: {
            brief: {
              select: {
                id: true,
                title: true,
                businessType: true,
                targetAudience: true,
              },
            },
          },
        },
      },
    })

    if (!approvalFlow) {
      return apiError("Approval flow not found", 404)
    }

    return apiSuccess(approvalFlow)
  } catch (error) {
    console.error("Error fetching approval flow:", error)
    return apiError("Failed to fetch approval flow", 500)
  }
}

// PUT /api/approval-flows/[id] - Update approval flow (approve/reject)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const validation = await validateRequest(request, updateApprovalFlowSchema)

    if (!validation.success) {
      return apiError(validation.error, 400)
    }

    const existingFlow = await prisma.approvalFlow.findUnique({
      where: { id },
      include: {
        content: true,
      },
    })

    if (!existingFlow) {
      return apiError("Approval flow not found", 404)
    }

    // Prevent updating already processed flows
    if (existingFlow.status !== "pending") {
      return apiError("Cannot update approval flow that has already been processed", 400)
    }

    const updateData: any = {
      status: validation.data.status,
      feedback: validation.data.feedback,
    }

    // Set timestamp based on status
    if (validation.data.status === "approved") {
      updateData.approvedAt = new Date()
    } else if (validation.data.status === "rejected") {
      updateData.rejectedAt = new Date()
    }

    const updatedFlow = await prisma.approvalFlow.update({
      where: { id },
      data: updateData,
      include: {
        content: {
          include: {
            approvalFlows: {
              orderBy: { stepNumber: "asc" },
            },
          },
        },
      },
    })

    // Check if all required approval steps are completed
    const allFlows = updatedFlow.content.approvalFlows
    const requiredFlows = allFlows.filter(flow => flow.isRequired)
    const allRequiredApproved = requiredFlows.every(flow =>
      flow.status === "approved" || flow.status === "skipped"
    )
    const anyRejected = allFlows.some(flow => flow.status === "rejected")

    // Update content status based on approval flow status
    let contentStatus = updatedFlow.content.status
    if (anyRejected) {
      contentStatus = "draft" // Send back to draft if any step is rejected
    } else if (allRequiredApproved) {
      contentStatus = "approved" // All required steps approved
    } else {
      contentStatus = "review" // Still in review process
    }

    if (contentStatus !== updatedFlow.content.status) {
      await prisma.content.update({
        where: { id: updatedFlow.content.id },
        data: { status: contentStatus },
      })
    }

    return apiSuccess(updatedFlow, "Approval flow updated successfully")
  } catch (error) {
    console.error("Error updating approval flow:", error)
    return apiError("Failed to update approval flow", 500)
  }
}

// DELETE /api/approval-flows/[id] - Delete approval flow step
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const existingFlow = await prisma.approvalFlow.findUnique({
      where: { id },
    })

    if (!existingFlow) {
      return apiError("Approval flow not found", 404)
    }

    // Prevent deleting processed flows
    if (existingFlow.status !== "pending") {
      return apiError("Cannot delete approval flow that has been processed", 400)
    }

    await prisma.approvalFlow.delete({
      where: { id },
    })

    return apiSuccess(null, "Approval flow deleted successfully")
  } catch (error) {
    console.error("Error deleting approval flow:", error)
    return apiError("Failed to delete approval flow", 500)
  }
}

// PATCH /api/approval-flows/[id] - Skip approval step
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const existingFlow = await prisma.approvalFlow.findUnique({
      where: { id },
    })

    if (!existingFlow) {
      return apiError("Approval flow not found", 404)
    }

    if (existingFlow.status !== "pending") {
      return apiError("Cannot skip approval flow that has already been processed", 400)
    }

    const updatedFlow = await prisma.approvalFlow.update({
      where: { id },
      data: {
        status: "skipped",
        feedback: "Step skipped",
      },
    })

    return apiSuccess(updatedFlow, "Approval step skipped successfully")
  } catch (error) {
    console.error("Error skipping approval flow:", error)
    return apiError("Failed to skip approval flow", 500)
  }
}