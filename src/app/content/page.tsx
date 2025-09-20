import React from "react"
import { ContentLibrary } from "@/components/ContentLibrary"

export default function ContentPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-ds-4 py-ds-6">
        <div className="mb-ds-6">
          <h1 className="font-heading text-4xl font-semibold text-foreground mb-ds-2">
            Content Bibliotheek
          </h1>
          <p className="font-body text-lg text-muted-foreground">
            Beheer en organiseer uw gegenereerde Nederlandse content
          </p>
        </div>

        <ContentLibrary />
      </div>
    </div>
  )
}