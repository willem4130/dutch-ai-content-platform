import React from "react"
import { ApprovalWorkflow } from "@/components/ApprovalWorkflow"

export default function ApprovalsPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-ds-4 py-ds-6">
        <div className="mb-ds-6">
          <h1 className="font-heading text-4xl font-semibold text-foreground mb-ds-2">
            Goedkeuring Workflow
          </h1>
          <p className="font-body text-lg text-muted-foreground">
            Beheer content goedkeuringen en review processen
          </p>
        </div>

        <ApprovalWorkflow />
      </div>
    </div>
  )
}