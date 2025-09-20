import { NextRequest } from "next/server"
import { apiSuccess, apiError } from "@/lib/api-utils"
import * as z from "zod"
import { generateIntelligentContent } from "@/lib/openai-client"

const generateDirectSchema = z.object({
  topic: z.string().min(1, "Topic is required"),
  category: z.enum([
    "Workshop Ervaringen",
    "Team Building",
    "Seizoensactiviteiten",
    "Event Tips",
    "Event Business Insights",
    "Activiteit Trends",
    "Bedrijfsevents"
  ], { required_error: "Category is required" }),
  extraInput: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validation = generateDirectSchema.safeParse(body)

    if (!validation.success) {
      const errors = validation.error.errors.map(e => e.message).join(", ")
      return apiError(`Validation failed: ${errors}`, 400)
    }

    const { topic, category, extraInput } = validation.data

    // Generate intelligent content using GPT-4 with category-specific prompts
    const generatedContent = await generateIntelligentContent({
      topic,
      category,
      extraInput
    })

    return apiSuccess({
      content: generatedContent,
      metadata: {
        topic,
        category,
        extraInput,
        wordCount: generatedContent.wordCount,
        readingTime: generatedContent.readingTime,
        generatedAt: new Date().toISOString(),
      }
    }, "Content successfully generated")

  } catch (error) {
    console.error("Error generating content:", error)
    return apiError("Failed to generate content", 500)
  }
}

