"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Search, Filter, MoreVertical, Edit, Trash2, Calendar, Copy } from "lucide-react"

interface ContentItem {
  id: string
  title: string
  content: string
  contentType: string
  platform?: string
  status: string
  tone: string
  wordCount?: number
  readingTime?: number
  createdAt: string
  brief: {
    title: string
    businessType: string
  }
}

export function ContentLibrary() {
  const [content, setContent] = useState<ContentItem[]>([])
  const [filteredContent, setFilteredContent] = useState<ContentItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [platformFilter, setPlatformFilter] = useState<string>("all")

  useEffect(() => {
    fetchContent()
  }, [])

  useEffect(() => {
    filterContent()
  }, [content, searchTerm, statusFilter, platformFilter])

  const fetchContent = async () => {
    try {
      const response = await fetch("/api/content")
      if (response.ok) {
        const data = await response.json()
        setContent(data.content || [])
      }
    } catch (error) {
      console.error("Failed to fetch content:", error)
    } finally {
      setLoading(false)
    }
  }

  const filterContent = () => {
    let filtered = content.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.content.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesStatus = statusFilter === "all" || item.status === statusFilter
      const matchesPlatform = platformFilter === "all" || item.platform === platformFilter

      return matchesSearch && matchesStatus && matchesPlatform
    })

    setFilteredContent(filtered)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft": return "bg-yellow-100 text-yellow-800"
      case "review": return "bg-blue-100 text-blue-800"
      case "approved": return "bg-green-100 text-green-800"
      case "published": return "bg-purple-100 text-purple-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  const getPlatformIcon = (platform?: string) => {
    switch (platform) {
      case "linkedin": return "🔗"
      case "instagram": return "📸"
      case "facebook": return "👥"
      case "website": return "🌐"
      default: return "📄"
    }
  }

  const truncateContent = (text: string, maxLength: number = 150) => {
    return text.length > maxLength ? text.substring(0, maxLength) + "..." : text
  }

  const handleDeleteContent = async (id: string) => {
    if (window.confirm("Weet u zeker dat u deze content wilt verwijderen?")) {
      try {
        const response = await fetch(`/api/content/${id}`, {
          method: "DELETE"
        })
        if (response.ok) {
          fetchContent() // Refresh the list
        }
      } catch (error) {
        console.error("Failed to delete content:", error)
      }
    }
  }

  const handleCopyContent = (content: string) => {
    navigator.clipboard.writeText(content)
    // You could add a toast notification here
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-ds-8">
        <div className="text-muted-foreground">Content laden...</div>
      </div>
    )
  }

  return (
    <div className="space-y-ds-6">
      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl">Filter & Zoeken</CardTitle>
        </CardHeader>
        <CardContent className="space-y-ds-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-ds-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Zoeken in content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle statussen</SelectItem>
                <SelectItem value="draft">Concept</SelectItem>
                <SelectItem value="review">In review</SelectItem>
                <SelectItem value="approved">Goedgekeurd</SelectItem>
                <SelectItem value="published">Gepubliceerd</SelectItem>
              </SelectContent>
            </Select>

            <Select value={platformFilter} onValueChange={setPlatformFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Platform" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle platforms</SelectItem>
                <SelectItem value="linkedin">LinkedIn</SelectItem>
                <SelectItem value="instagram">Instagram</SelectItem>
                <SelectItem value="facebook">Facebook</SelectItem>
                <SelectItem value="website">Website</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={() => {
              setSearchTerm("")
              setStatusFilter("all")
              setPlatformFilter("all")
            }}>
              <Filter className="mr-2 h-4 w-4" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-ds-4">
        {filteredContent.map((item) => (
          <Card key={item.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-ds-2">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="font-heading text-lg line-clamp-2">
                    {item.title}
                  </CardTitle>
                  <CardDescription className="font-body">
                    {item.brief.title}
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
                    <DropdownMenuItem onClick={() => handleCopyContent(item.content)}>
                      <Copy className="mr-2 h-4 w-4" />
                      Kopiëren
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Calendar className="mr-2 h-4 w-4" />
                      Plannen
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleDeleteContent(item.id)}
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
                <div className="flex items-center gap-ds-2">
                  <span className="text-lg">{getPlatformIcon(item.platform)}</span>
                  <Badge variant="outline">{item.contentType}</Badge>
                </div>
                <Badge className={getStatusColor(item.status)}>
                  {item.status}
                </Badge>
              </div>

              <p className="font-body text-sm text-muted-foreground">
                {truncateContent(item.content)}
              </p>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center gap-ds-4">
                  {item.wordCount && (
                    <span>{item.wordCount} woorden</span>
                  )}
                  {item.readingTime && (
                    <span>{item.readingTime} min lezen</span>
                  )}
                </div>
                <span>{new Date(item.createdAt).toLocaleDateString("nl-NL")}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredContent.length === 0 && !loading && (
        <Card>
          <CardContent className="text-center py-ds-8">
            <div className="text-muted-foreground">
              {searchTerm || statusFilter !== "all" || platformFilter !== "all"
                ? "Geen content gevonden met de huidige filters."
                : "Nog geen content gegenereerd. Start met het maken van nieuwe content!"
              }
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}