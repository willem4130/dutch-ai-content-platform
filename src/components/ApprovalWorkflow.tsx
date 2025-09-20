"use client"

import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { CheckCircle, XCircle, Clock, MessageCircle, User, Eye } from "lucide-react"

interface ApprovalItem {
  id: string
  contentTitle: string
  contentPreview: string
  requester: string
  stepName: string
  deadline: string
  status: 'pending' | 'approved' | 'rejected'
  platform: string
  campaign?: string
}

const sampleApprovals: ApprovalItem[] = [
  {
    id: "1",
    contentTitle: "Wintermenu Promotie Instagram Post",
    contentPreview: "Ontdek onze nieuwe wintergerechten! Van hartverwarmende soepen tot seizoensgebonden specialiteiten...",
    requester: "Marketing Team",
    stepName: "Brand Review",
    deadline: "2024-01-15",
    status: "pending",
    platform: "Instagram",
    campaign: "Wintermenu 2024"
  },
  {
    id: "2",
    contentTitle: "Chef's Tips LinkedIn Article",
    contentPreview: "5 Professionele kooktips voor het bereiden van perfecte wintergroenten. Als chef met 20 jaar ervaring...",
    requester: "Content Team",
    stepName: "Final Approval",
    deadline: "2024-01-16",
    status: "pending",
    platform: "LinkedIn"
  },
  {
    id: "3",
    contentTitle: "Weekend Special Facebook Post",
    contentPreview: "Dit weekend hebben we een speciale actie! Kom genieten van ons 3-gangen weekend menu...",
    requester: "Social Media",
    stepName: "Legal Review",
    deadline: "2024-01-14",
    status: "approved",
    platform: "Facebook",
    campaign: "Weekend Specials"
  }
]

export function ApprovalWorkflow() {
  const [approvals, setApprovals] = useState<ApprovalItem[]>(sampleApprovals)
  const [selectedItem, setSelectedItem] = useState<ApprovalItem | null>(null)
  const [feedback, setFeedback] = useState("")

  const handleApproval = (id: string, action: 'approve' | 'reject') => {
    setApprovals(prev =>
      prev.map(item =>
        item.id === id
          ? { ...item, status: action === 'approve' ? 'approved' : 'rejected' }
          : item
      )
    )
    setSelectedItem(null)
    setFeedback("")
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return null
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return "bg-yellow-100 text-yellow-800"
      case 'approved': return "bg-green-100 text-green-800"
      case 'rejected': return "bg-red-100 text-red-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return "Wacht op goedkeuring"
      case 'approved': return "Goedgekeurd"
      case 'rejected': return "Afgekeurd"
      default: return status
    }
  }

  const getPlatformEmoji = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return "📸"
      case 'linkedin': return "🔗"
      case 'facebook': return "👥"
      case 'website': return "🌐"
      default: return "📱"
    }
  }

  const formatDeadline = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("nl-NL", {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const isOverdue = (deadline: string) => {
    return new Date(deadline) < new Date()
  }

  const pendingCount = approvals.filter(item => item.status === 'pending').length

  return (
    <div className="space-y-ds-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-ds-4">
        <Card>
          <CardContent className="p-ds-4">
            <div className="flex items-center gap-ds-3">
              <Clock className="h-8 w-8 text-yellow-600" />
              <div>
                <p className="text-2xl font-bold">{pendingCount}</p>
                <p className="text-sm text-muted-foreground">Wachtend op goedkeuring</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-ds-4">
            <div className="flex items-center gap-ds-3">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">
                  {approvals.filter(item => item.status === 'approved').length}
                </p>
                <p className="text-sm text-muted-foreground">Goedgekeurd deze week</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-ds-4">
            <div className="flex items-center gap-ds-3">
              <User className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">3</p>
                <p className="text-sm text-muted-foreground">Actieve reviewers</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Approval Queue */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl">Goedkeuring Wachtrij</CardTitle>
          <CardDescription>
            Content items die wachten op review en goedkeuring
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-ds-4">
            {approvals.map((item) => (
              <div
                key={item.id}
                className="border border-border rounded-lg p-ds-4 hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-ds-2">
                    <div className="flex items-center gap-ds-2">
                      <span className="text-lg">{getPlatformEmoji(item.platform)}</span>
                      <h3 className="font-heading font-medium">{item.contentTitle}</h3>
                      {item.campaign && (
                        <Badge variant="outline" className="text-xs">
                          {item.campaign}
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {item.contentPreview}
                    </p>

                    <div className="flex items-center gap-ds-4 text-xs text-muted-foreground">
                      <span>👤 {item.requester}</span>
                      <span>📋 {item.stepName}</span>
                      <span className={isOverdue(item.deadline) ? "text-red-600 font-medium" : ""}>
                        ⏰ {formatDeadline(item.deadline)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-ds-2">
                    <Badge className={getStatusColor(item.status)}>
                      <span className="mr-1">{getStatusIcon(item.status)}</span>
                      {getStatusLabel(item.status)}
                    </Badge>

                    {item.status === 'pending' && (
                      <div className="flex gap-ds-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedItem(item)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Review
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Review Modal */}
      {selectedItem && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="font-heading text-xl flex items-center gap-ds-2">
              <MessageCircle className="h-5 w-5" />
              Review: {selectedItem.contentTitle}
            </CardTitle>
            <CardDescription>
              {selectedItem.stepName} voor {selectedItem.platform}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-ds-4">
            <div className="p-ds-4 bg-muted rounded-lg">
              <h4 className="font-medium mb-ds-2">Content Preview:</h4>
              <p className="text-sm">{selectedItem.contentPreview}</p>
            </div>

            <div className="space-y-ds-2">
              <label className="text-sm font-medium">Feedback (optioneel):</label>
              <Textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Voeg feedback toe voor de aanvrager..."
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-ds-2">
              <Button variant="outline" onClick={() => setSelectedItem(null)}>
                Annuleren
              </Button>
              <Button
                variant="destructive"
                onClick={() => handleApproval(selectedItem.id, 'reject')}
              >
                <XCircle className="h-4 w-4 mr-2" />
                Afkeuren
              </Button>
              <Button
                onClick={() => handleApproval(selectedItem.id, 'approve')}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Goedkeuren
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {approvals.filter(item => item.status === 'pending').length === 0 && (
        <Card>
          <CardContent className="text-center py-ds-8">
            <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-ds-4" />
            <div className="text-muted-foreground">
              Alle content items zijn goedgekeurd! Geen pending reviews.
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}