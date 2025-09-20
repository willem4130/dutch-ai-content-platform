import OpenAI from "openai"
import { z } from "zod"
import { PrismaClient } from "@prisma/client"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const prisma = new PrismaClient()

export const ContentGenerationResponseSchema = z.object({
  title: z.string(),
  content: z.string(),
  type: z.string(),
  platform: z.string(),
  wordCount: z.number(),
  readingTime: z.number(),
})

export type ContentGenerationResponse = z.infer<typeof ContentGenerationResponseSchema>

interface GenerateContentParams {
  topic: string
  category: string
  extraInput?: string
  agentId?: string // Optional agent ID, defaults to default agent
}

// Helper function to get agent configuration from database
async function getAgentConfiguration(agentId?: string) {
  // Default to the default agent if no agentId provided
  const targetAgentId = agentId || "default-agent"

  const agent = await prisma.aIAgent.findUnique({
    where: { id: targetAgentId },
    include: {
      categoryPrompts: true,
      technicalConfig: true,
      writingInstructions: true,
    }
  })

  if (!agent) {
    // Fallback to default agent if specified agent not found
    const defaultAgent = await prisma.aIAgent.findFirst({
      where: { isDefault: true },
      include: {
        categoryPrompts: true,
        technicalConfig: true,
        writingInstructions: true,
      }
    })

    if (!defaultAgent) {
      throw new Error("No default agent found. Please run the seed script.")
    }

    return defaultAgent
  }

  return agent
}

export async function generateIntelligentContent({
  topic,
  category,
  extraInput,
  agentId
}: GenerateContentParams): Promise<ContentGenerationResponse> {
  try {
    // Get agent configuration from database
    const agent = await getAgentConfiguration(agentId)

    // Find the category prompt
    const categoryPrompt = agent.categoryPrompts.find(
      prompt => prompt.category === category
    )

    if (!categoryPrompt) {
      throw new Error(`No prompt found for category: ${category}`)
    }

    // Get technical configuration or use defaults
    const config = agent.technicalConfig || {
      model: "gpt-4o",
      temperature: 0.7,
      maxTokens: 2000,
      responseFormat: "json_object"
    }

    // Get writing instructions or use defaults
    const instructions = agent.writingInstructions

    // Build SEO requirements from writing instructions
    let seoRequirements = ""
    if (instructions?.seoOptimization) {
      const seoRules = instructions.seoOptimization.split(",").map(rule => rule.trim()).filter(rule => rule)
      if (seoRules.length > 0) {
        seoRequirements = `

SEO Optimalisatie vereisten:
${seoRules.map(rule => `- ${rule}`).join("\n")}`
      }
    }

    // Build content requirements from writing instructions
    let contentRequirements = ""
    if (instructions?.contentRequirements) {
      const requirements = instructions.contentRequirements.split(",").map(req => req.trim()).filter(req => req)
      if (requirements.length > 0) {
        contentRequirements = `

Content vereisten:
${requirements.map(req => `- ${req}`).join("\n")}`
      }
    }

    // Build language guidelines from writing instructions
    let languageGuidelines = ""
    if (instructions?.languageGuidelines) {
      const guidelines = instructions.languageGuidelines.split(",").map(guide => guide.trim()).filter(guide => guide)
      if (guidelines.length > 0) {
        languageGuidelines = `

Taal richtlijnen:
${guidelines.map(guide => `- ${guide}`).join("\n")}`
      }
    }

    let userPrompt = `Onderwerp: ${topic}
${extraInput ? `Extra informatie: ${extraInput}` : ""}

Creëer een complete content stuk (titel + content) van ongeveer 300-500 woorden dat perfect past bij het onderwerp en de categorie. Gebruik de Nederlandse taal en zorg voor hoogwaardige, engaging content die geschikt is voor publicatie op goeduitje.nl.

De content moet:
- Een catchy, SEO-vriendelijke titel hebben
- Goed gestructureerd zijn met paragrafen
- Actionable informatie bevatten
- Een uitnodigende call-to-action hebben
- Optimaal zijn voor de Nederlandse markt${contentRequirements}${languageGuidelines}${seoRequirements}

Formatteer als JSON met:
{
  "title": "De titel",
  "content": "De volledige content met \\n voor nieuwe regels",
  "type": "blog_post",
  "platform": "goeduitje.nl"
}`

    // Use custom user prompt template if available
    if (instructions?.userPromptTemplate) {
      userPrompt = instructions.userPromptTemplate
        .replace("{topic}", topic)
        .replace("{extraInput}", extraInput || "")

      // Add SEO, content, and language requirements to custom template
      if (contentRequirements || languageGuidelines || seoRequirements) {
        userPrompt += `${contentRequirements}${languageGuidelines}${seoRequirements}`
      }
    }

    const completion = await openai.chat.completions.create({
      model: config.model,
      messages: [
        { role: "system", content: categoryPrompt.prompt },
        { role: "user", content: userPrompt }
      ],
      temperature: config.temperature,
      max_tokens: config.maxTokens,
      response_format: { type: config.responseFormat as "json_object" | "text" }
    })

    const responseContent = completion.choices[0]?.message?.content
    if (!responseContent) {
      throw new Error("No content generated")
    }

    const parsedContent = JSON.parse(responseContent)

    const wordCount = parsedContent.content.split(/\s+/).length
    const readingTime = Math.ceil(wordCount / 200)

    const result = {
      title: parsedContent.title,
      content: parsedContent.content,
      type: parsedContent.type || "blog_post",
      platform: parsedContent.platform || "goeduitje.nl",
      wordCount,
      readingTime
    }

    // First create a ContentBrief record for the generated content
    const contentBrief = await prisma.contentBrief.create({
      data: {
        title: result.title,
        businessType: "restaurant", // Default value, can be made configurable
        targetAudience: "Nederlandse consumenten",
        contentType: "social-media",
        tone: categoryPrompt.tone,
        keyMessages: topic,
        language: "nl",
        status: "active"
      }
    }).catch(err => {
      console.warn("Failed to create content brief:", err)
      return null
    })

    // Store the generated content with agent and brief reference
    if (contentBrief) {
      await prisma.content.create({
        data: {
          briefId: contentBrief.id,
          agentId: agent.id,
          title: result.title,
          content: result.content,
          contentType: result.type,
          platform: result.platform,
          language: "nl",
          tone: categoryPrompt.tone,
          wordCount: result.wordCount,
          readingTime: result.readingTime,
          status: "draft",
        }
      }).catch(err => {
        console.warn("Failed to store generated content:", err)
        // Don't fail the generation if storage fails
      })
    }

    return ContentGenerationResponseSchema.parse(result)
  } catch (error) {
    console.error("Content generation error:", error)
    throw new Error("Failed to generate content with AI")
  }
}

export async function testOpenAIConnection(): Promise<boolean> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: "Test" }],
      max_tokens: 5
    })
    return !!response.choices[0]?.message?.content
  } catch {
    return false
  }
}