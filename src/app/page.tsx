import React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, Sparkles, FileText, Globe } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-ds-4 py-ds-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-ds-6">
            <h1 className="font-heading text-5xl font-semibold text-foreground mb-ds-4">
              Nederlandse AI Content Platform
            </h1>
            <p className="font-body text-xl text-muted-foreground mb-ds-6 max-w-3xl mx-auto">
              Genereer professionele Nederlandse content voor uw culinaire bedrijf
              met onze geavanceerde AI-technologie
            </p>
            <Link href="/generate">
              <Button size="lg" className="font-body px-ds-6 py-ds-3">
                <Sparkles className="mr-2 h-5 w-5" />
                Start Content Genereren
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-ds-6 mt-ds-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading flex items-center gap-2">
                  <Globe className="h-6 w-6 text-primary" />
                  Nederlandse Content
                </CardTitle>
                <CardDescription>
                  Gespecialiseerd in het maken van authentieke Nederlandse content
                  voor de culinaire sector
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="font-body text-sm space-y-2 text-muted-foreground">
                  <li>• Kookworkshops</li>
                  <li>• Recepten</li>
                  <li>• Seizoensgerechten</li>
                  <li>• Chef&apos;s Tips</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-heading flex items-center gap-2">
                  <FileText className="h-6 w-6 text-primary" />
                  Bedrijfscontent
                </CardTitle>
                <CardDescription>
                  Professionele content voor uw culinaire bedrijf en team
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="font-body text-sm space-y-2 text-muted-foreground">
                  <li>• Bedrijfsinzichten</li>
                  <li>• Team Building</li>
                  <li>• Culinaire Trends</li>
                  <li>• Marketing Content</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-heading flex items-center gap-2">
                  <Sparkles className="h-6 w-6 text-primary" />
                  AI-Powered
                </CardTitle>
                <CardDescription>
                  Geavanceerde AI-technologie voor hoogwaardige content
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="font-body text-sm space-y-2 text-muted-foreground">
                  <li>• Snelle generatie</li>
                  <li>• Media ondersteuning</li>
                  <li>• SEO geoptimaliseerd</li>
                  <li>• Consistent merk</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}