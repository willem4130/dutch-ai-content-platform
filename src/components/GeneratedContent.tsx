"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Copy, Download, RefreshCw, Clock, Type, Eye } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface GeneratedContentProps {
  content: {
    title: string
    content: string
    type: string
    platform: string
  }
  metadata: {
    topic: string
    category: string
    wordCount: number
    readingTime: number
    generatedAt: string
  }
  onRegenerate?: () => void
}

export function GeneratedContent({ content, metadata, onRegenerate }: GeneratedContentProps) {
  const { toast } = useToast()

  const copyToClipboard = async (text: string, type: string = "content") => {
    try {
      await navigator.clipboard.writeText(text)
      toast({
        title: "Gekopieerd!",
        description: `${type === "title" ? "Titel" : "Content"} is gekopieerd naar het klembord.`,
      })
    } catch (err) {
      toast({
        title: "Fout",
        description: "Kon niet kopiëren naar klembord.",
        variant: "destructive",
      })
    }
  }

  const downloadAsText = () => {
    const fullContent = `${content.title}\n\n${content.content}`
    const blob = new Blob([fullContent], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${metadata.topic.replace(/[^a-z0-9]/gi, "_")}_content.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Gedownload!",
      description: "Content is gedownload als tekstbestand.",
    })
  }

  const formatContent = (text: string) => {
    return text.split("\n").map((line, index) => {
      if (line.startsWith("# ")) {
        return <h1 key={index} className="text-2xl font-bold mb-ds-4">{line.substring(2)}</h1>
      }
      if (line.startsWith("## ")) {
        return <h2 key={index} className="text-xl font-semibold mb-ds-3">{line.substring(3)}</h2>
      }
      if (line.startsWith("**") && line.endsWith("**")) {
        return <p key={index} className="font-semibold mb-ds-2">{line.substring(2, line.length - 2)}</p>
      }
      if (line.startsWith("• ")) {
        return <li key={index} className="ml-ds-4 mb-ds-1">{line.substring(2)}</li>
      }
      if (line.trim() === "") {
        return <br key={index} />
      }
      return <p key={index} className="mb-ds-2">{line}</p>
    })
  }

  return (
    <div className="space-y-ds-6">
      {/* Metadata Header */}
      <Card>
        <CardHeader className="pb-ds-3">
          <div className="flex items-center justify-between">
            <div className="space-y-ds-2">
              <CardTitle className="text-lg">Gegenereerde Content</CardTitle>
              <div className="flex items-center gap-ds-2 text-sm text-muted-foreground">
                <Badge variant="secondary">{metadata.category}</Badge>
                <Badge variant="outline">{content.type}</Badge>
                {content.platform !== "general" && (
                  <Badge variant="outline">{content.platform}</Badge>
                )}
              </div>
            </div>
            <div className="flex items-center gap-ds-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onRegenerate}
                className="flex items-center gap-ds-2"
              >
                <RefreshCw className="h-4 w-4" />
                Opnieuw
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-3 gap-ds-4 text-sm">
            <div className="flex items-center gap-ds-2">
              <Type className="h-4 w-4 text-muted-foreground" />
              <span>{metadata.wordCount} woorden</span>
            </div>
            <div className="flex items-center gap-ds-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>{metadata.readingTime} min lezen</span>
            </div>
            <div className="flex items-center gap-ds-2">
              <Eye className="h-4 w-4 text-muted-foreground" />
              <span>Topic: {metadata.topic}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content Display */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">{content.title}</CardTitle>
            <div className="flex items-center gap-ds-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(content.title, "title")}
                className="flex items-center gap-ds-1"
              >
                <Copy className="h-4 w-4" />
                Titel
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none">
            {formatContent(content.content)}
          </div>

          <Separator className="my-ds-4" />

          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              Gegenereerd op {new Date(metadata.generatedAt).toLocaleString("nl-NL")}
            </div>
            <div className="flex items-center gap-ds-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(content.content)}
                className="flex items-center gap-ds-2"
              >
                <Copy className="h-4 w-4" />
                Kopieer Content
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={downloadAsText}
                className="flex items-center gap-ds-2"
              >
                <Download className="h-4 w-4" />
                Download
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}