"use client"

import React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { FileUpload } from "@/components/FileUpload"
import { GeneratedContent } from "@/components/GeneratedContent"
import { Loader2, Send, Image, FileText, Sparkles } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const DUTCH_CATEGORIES = [
  "Workshop Ervaringen",
  "Team Building",
  "Seizoensactiviteiten",
  "Event Tips",
  "Event Business Insights",
  "Activiteit Trends",
  "Bedrijfsevents"
] as const

const formSchema = z.object({
  topic: z.string().min(5, "Onderwerp moet minimaal 5 karakters bevatten"),
  category: z.enum(DUTCH_CATEGORIES, {
    required_error: "Selecteer een categorie",
  }),
  extraInput: z.string().optional(),
  mediaFiles: z.array(z.object({
    file: z.instanceof(File),
    type: z.enum(["image", "video"]),
    url: z.string()
  })).optional()
})

type FormData = z.infer<typeof formSchema>

interface GeneratedContentData {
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
}

export function ContentGenerationForm() {
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [uploadedFiles, setUploadedFiles] = React.useState<Array<{
    file: File
    type: "image" | "video"
    url: string
  }>>([])
  const [generatedContent, setGeneratedContent] = React.useState<GeneratedContentData | null>(null)
  const { toast } = useToast()

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: "",
      extraInput: "",
      mediaFiles: []
    }
  })

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true)

    try {
      const requestBody = {
        topic: data.topic,
        category: data.category,
        extraInput: data.extraInput || undefined
      }

      const response = await fetch("/api/content/generate-direct", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to generate content")
      }

      const result = await response.json()
      setGeneratedContent(result.data)

      toast({
        title: "Content gegenereerd! ✨",
        description: `Uw ${data.category.toLowerCase()} content over "${data.topic}" is klaar.`,
      })

    } catch (error) {
      console.error("Error generating content:", error)
      toast({
        title: "Fout bij genereren",
        description: error instanceof Error ? error.message : "Er ging iets mis bij het genereren van content.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRegenerate = () => {
    const formData = form.getValues()
    onSubmit(formData)
  }

  const handleFilesUploaded = (files: Array<{file: File, type: "image" | "video", url: string}>) => {
    setUploadedFiles(files)
    form.setValue("mediaFiles", files)
  }

  return (
    <div className="max-w-6xl mx-auto space-y-ds-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-ds-8">
        {/* Content Generation Form */}
        <div className="space-y-ds-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-ds-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Content Generator
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-ds-6">
                  <FormField
                    control={form.control}
                    name="topic"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Onderwerp *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Bijv. Herfstrecepten met pompoen"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Categorie *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecteer een categorie" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {DUTCH_CATEGORIES.map((category) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="extraInput"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Extra informatie</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Eventuele aanvullende informatie of specifieke wensen..."
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Separator />

                  <div className="space-y-ds-3">
                    <div className="flex items-center gap-ds-2">
                      <Image className="h-4 w-4" />
                      <span className="text-sm font-medium">Media Upload</span>
                    </div>
                    <FileUpload onFilesUploaded={handleFilesUploaded} />

                    {uploadedFiles.length > 0 && (
                      <div className="text-sm text-muted-foreground">
                        {uploadedFiles.length} bestand(en) geüpload
                      </div>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-ds-2 h-4 w-4 animate-spin" />
                        Content genereren...
                      </>
                    ) : (
                      <>
                        <Send className="mr-ds-2 h-4 w-4" />
                        Genereer Content
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        {/* Generated Content Display */}
        <div className="space-y-ds-6">
          {generatedContent ? (
            <GeneratedContent
              content={generatedContent.content}
              metadata={generatedContent.metadata}
              onRegenerate={handleRegenerate}
            />
          ) : (
            <Card className="h-full flex items-center justify-center min-h-[400px]">
              <CardContent className="text-center space-y-ds-4">
                <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center">
                  <FileText className="h-8 w-8 text-muted-foreground" />
                </div>
                <div className="space-y-ds-2">
                  <h3 className="text-lg font-semibold">Klaar voor content generatie</h3>
                  <p className="text-muted-foreground text-sm max-w-sm mx-auto">
                    Vul het formulier in en klik op &quot;Genereer Content&quot; om professionele Nederlandse content te maken.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}