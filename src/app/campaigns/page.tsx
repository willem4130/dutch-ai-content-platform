import React from "react"
import { CampaignManagement } from "@/components/CampaignManagement"

export default function CampaignsPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-ds-4 py-ds-6">
        <div className="mb-ds-6">
          <h1 className="font-heading text-4xl font-semibold text-foreground mb-ds-2">
            Campagne Beheer
          </h1>
          <p className="font-body text-lg text-muted-foreground">
            Organiseer en beheer uw marketingcampagnes en content planning
          </p>
        </div>

        <CampaignManagement />
      </div>
    </div>
  )
}