import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ContentGenerationForm } from "@/components/ContentGenerationForm"

export default function GeneratePage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-ds-4 py-ds-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-ds-6">
            <h1 className="font-heading text-4xl font-semibold text-foreground mb-ds-2">
              AI Content Generatie
            </h1>
            <p className="font-body text-lg text-muted-foreground">
              Maak professionele Nederlandse content voor uw culinaire bedrijf
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-2xl">
                Content Brief
              </CardTitle>
              <CardDescription>
                Vul de onderstaande velden in om uw content te genereren
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ContentGenerationForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}