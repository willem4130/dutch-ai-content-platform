"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Plus, Calendar, Users, Target, MoreVertical, Edit, Trash2, FileText, TrendingUp } from "lucide-react"

interface Campaign {
  id: string
  name: string
  description: string
  targetMarket: string
  startDate: string
  endDate?: string
  budget?: number
  currency: string
  platforms: string
  objectives: string
  status: string
  performance?: string
  createdAt: string
  _count?: {
    contents: number
  }
}

interface NewCampaignForm {
  name: string
  description: string
  targetMarket: string
  startDate: string
  endDate: string
  budget: string
  platforms: string[]
  objectives: string
}

const platformOptions = [
  { value: "linkedin", label: "LinkedIn", emoji: "🔗" },
  { value: "instagram", label: "Instagram", emoji: "📸" },
  { value: "facebook", label: "Facebook", emoji: "👥" },
  { value: "google-ads", label: "Google Ads", emoji: "🎯" },
  { value: "website", label: "Website", emoji: "🌐" }
]

const targetMarkets = [
  { value: "netherlands", label: "Nederland" },
  { value: "belgium", label: "België" },
  { value: "dutch-speaking", label: "Nederlandstalig gebied" }
]

export function CampaignManagement() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newCampaign, setNewCampaign] = useState<NewCampaignForm>({
    name: "",
    description: "",
    targetMarket: "netherlands",
    startDate: "",
    endDate: "",
    budget: "",
    platforms: [],
    objectives: ""
  })

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const fetchCampaigns = async () => {
    try {
      const response = await fetch("/api/campaigns")
      if (response.ok) {
        const data = await response.json()
        setCampaigns(data.campaigns || [])
      }
    } catch (error) {
      console.error("Failed to fetch campaigns:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateCampaign = async () => {
    try {
      const campaignData = {
        ...newCampaign,
        budget: newCampaign.budget ? parseFloat(newCampaign.budget) : undefined,
        platforms: newCampaign.platforms.join(",")
      }

      const response = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(campaignData)
      })

      if (response.ok) {
        setIsCreateDialogOpen(false)
        setNewCampaign({
          name: "",
          description: "",
          targetMarket: "netherlands",
          startDate: "",
          endDate: "",
          budget: "",
          platforms: [],
          objectives: ""
        })
        fetchCampaigns()
      }
    } catch (error) {
      console.error("Failed to create campaign:", error)
    }
  }

  const handleDeleteCampaign = async (id: string) => {
    if (window.confirm("Weet u zeker dat u deze campagne wilt verwijderen?")) {
      try {
        const response = await fetch(`/api/campaigns/${id}`, {
          method: "DELETE"
        })
        if (response.ok) {
          fetchCampaigns()
        }
      } catch (error) {
        console.error("Failed to delete campaign:", error)
      }
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "planning": return "bg-blue-100 text-blue-800"
      case "active": return "bg-green-100 text-green-800"
      case "paused": return "bg-yellow-100 text-yellow-800"
      case "completed": return "bg-purple-100 text-purple-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "planning": return "Planning"
      case "active": return "Actief"
      case "paused": return "Gepauzeerd"
      case "completed": return "Voltooid"
      default: return status
    }
  }

  const formatBudget = (budget?: number, currency: string = "EUR") => {
    if (!budget) return "Geen budget ingesteld"
    return new Intl.NumberFormat("nl-NL", {
      style: "currency",
      currency: currency
    }).format(budget)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("nl-NL")
  }

  const getPlatformEmojis = (platformsString: string) => {
    const platforms = platformsString.split(",")
    return platforms.map(platform => {
      const option = platformOptions.find(opt => opt.value === platform.trim())
      return option?.emoji || "📱"
    }).join(" ")
  }

  const togglePlatform = (platform: string) => {
    setNewCampaign(prev => ({
      ...prev,
      platforms: prev.platforms.includes(platform)
        ? prev.platforms.filter(p => p !== platform)
        : [...prev.platforms, platform]
    }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-ds-8">
        <div className="text-muted-foreground">Campagnes laden...</div>
      </div>
    )
  }

  return (
    <div className="space-y-ds-6">
      {/* Header with Create Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-foreground">
            Actieve Campagnes
          </h2>
          <p className="font-body text-muted-foreground">
            {campaigns.length} {campaigns.length === 1 ? "campagne" : "campagnes"}
          </p>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nieuwe Campagne
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Nieuwe Campagne Maken</DialogTitle>
              <DialogDescription>
                Maak een nieuwe marketingcampagne voor uw content.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-ds-4">
              <div className="grid grid-cols-2 gap-ds-4">
                <div className="space-y-ds-2">
                  <label className="text-sm font-medium">Campagne Naam</label>
                  <Input
                    value={newCampaign.name}
                    onChange={(e) => setNewCampaign(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Bijv. Wintermenu Promotie 2024"
                  />
                </div>
                <div className="space-y-ds-2">
                  <label className="text-sm font-medium">Doelmarkt</label>
                  <Select
                    value={newCampaign.targetMarket}
                    onValueChange={(value) => setNewCampaign(prev => ({ ...prev, targetMarket: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {targetMarkets.map(market => (
                        <SelectItem key={market.value} value={market.value}>
                          {market.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-ds-2">
                <label className="text-sm font-medium">Beschrijving</label>
                <Textarea
                  value={newCampaign.description}
                  onChange={(e) => setNewCampaign(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Beschrijf de doelen en strategie van deze campagne..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-ds-4">
                <div className="space-y-ds-2">
                  <label className="text-sm font-medium">Startdatum</label>
                  <Input
                    type="date"
                    value={newCampaign.startDate}
                    onChange={(e) => setNewCampaign(prev => ({ ...prev, startDate: e.target.value }))}
                  />
                </div>
                <div className="space-y-ds-2">
                  <label className="text-sm font-medium">Einddatum (optioneel)</label>
                  <Input
                    type="date"
                    value={newCampaign.endDate}
                    onChange={(e) => setNewCampaign(prev => ({ ...prev, endDate: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-ds-2">
                <label className="text-sm font-medium">Budget (€)</label>
                <Input
                  type="number"
                  value={newCampaign.budget}
                  onChange={(e) => setNewCampaign(prev => ({ ...prev, budget: e.target.value }))}
                  placeholder="5000"
                />
              </div>

              <div className="space-y-ds-2">
                <label className="text-sm font-medium">Platforms</label>
                <div className="grid grid-cols-3 gap-ds-2">
                  {platformOptions.map(platform => (
                    <Button
                      key={platform.value}
                      variant={newCampaign.platforms.includes(platform.value) ? "default" : "outline"}
                      size="sm"
                      onClick={() => togglePlatform(platform.value)}
                      className="justify-start"
                    >
                      <span className="mr-2">{platform.emoji}</span>
                      {platform.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-ds-2">
                <label className="text-sm font-medium">Doelstellingen</label>
                <Input
                  value={newCampaign.objectives}
                  onChange={(e) => setNewCampaign(prev => ({ ...prev, objectives: e.target.value }))}
                  placeholder="Bijv. brand-awareness, lead-generation, sales"
                />
              </div>

              <div className="flex justify-end gap-ds-2 pt-ds-4">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Annuleren
                </Button>
                <Button onClick={handleCreateCampaign}>
                  Campagne Maken
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-ds-4">
        {campaigns.map((campaign) => (
          <Card key={campaign.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-ds-2">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="font-heading text-lg line-clamp-2">
                    {campaign.name}
                  </CardTitle>
                  <CardDescription className="font-body">
                    {campaign.targetMarket}
                  </CardDescription>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Edit className="mr-2 h-4 w-4" />
                      Bewerken
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <FileText className="mr-2 h-4 w-4" />
                      Content Toevoegen
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <TrendingUp className="mr-2 h-4 w-4" />
                      Prestaties
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleDeleteCampaign(campaign.id)}
                      className="text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Verwijderen
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>

            <CardContent className="space-y-ds-3">
              <div className="flex items-center justify-between">
                <Badge className={getStatusColor(campaign.status)}>
                  {getStatusLabel(campaign.status)}
                </Badge>
                <div className="flex items-center gap-ds-1">
                  <span className="text-lg">{getPlatformEmojis(campaign.platforms)}</span>
                </div>
              </div>

              <p className="font-body text-sm text-muted-foreground line-clamp-2">
                {campaign.description}
              </p>

              <div className="space-y-ds-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-ds-1">
                  <Calendar className="h-3 w-3" />
                  <span>{formatDate(campaign.startDate)}</span>
                  {campaign.endDate && (
                    <span> - {formatDate(campaign.endDate)}</span>
                  )}
                </div>

                <div className="flex items-center gap-ds-1">
                  <Target className="h-3 w-3" />
                  <span>{campaign.objectives}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span>{formatBudget(campaign.budget, campaign.currency)}</span>
                  <div className="flex items-center gap-ds-1">
                    <FileText className="h-3 w-3" />
                    <span>{campaign._count?.contents || 0} content items</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {campaigns.length === 0 && !loading && (
        <Card>
          <CardContent className="text-center py-ds-8">
            <div className="text-muted-foreground">
              Nog geen campagnes aangemaakt. Start met het maken van uw eerste marketingcampagne!
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}