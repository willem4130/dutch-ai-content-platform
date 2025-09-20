import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { apiSuccess, apiError, validateRequest } from "@/lib/api-utils"
import { generateContentSchema } from "@/lib/validation-schemas"

// POST /api/content/generate - Generate Dutch content using AI
export async function POST(request: NextRequest) {
  try {
    const validation = await validateRequest(request, generateContentSchema)

    if (!validation.success) {
      return apiError(validation.error, 400)
    }

    const { briefId, contentType, platform, additionalInstructions, variations } = validation.data

    // Get the content brief
    const brief = await prisma.contentBrief.findUnique({
      where: { id: briefId },
    })

    if (!brief) {
      return apiError("Content brief not found", 404)
    }

    // Generate content using AI (mock implementation)
    const generatedContents = []

    for (let i = 0; i < variations; i++) {
      // Mock AI content generation - in production, this would call an AI service
      const mockContent = generateMockDutchContent(brief, contentType, platform, additionalInstructions)

      const content = await prisma.content.create({
        data: {
          briefId,
          title: mockContent.title,
          content: mockContent.content,
          contentType,
          platform,
          language: brief.language,
          tone: brief.tone,
          wordCount: mockContent.wordCount,
          readingTime: mockContent.readingTime,
          seoScore: mockContent.seoScore,
          engagementScore: mockContent.engagementScore,
          metadata: mockContent.metadata,
          version: 1,
        },
        include: {
          brief: true,
        },
      })

      generatedContents.push(content)
    }

    return apiSuccess({
      contents: generatedContents,
      brief,
    }, `Successfully generated ${variations} content variation${variations > 1 ? "s" : ""}`)
  } catch (error) {
    console.error("Error generating content:", error)
    return apiError("Failed to generate content", 500)
  }
}

// Mock Dutch content generation function
function generateMockDutchContent(
  brief: any,
  contentType: string,
  platform?: string,
  additionalInstructions?: string
) {
  const businessTypes: Record<string, string> = {
    restaurant: "restaurant",
    retailer: "winkel",
    "service-provider": "dienstverlener",
  }

  const tones: Record<string, string> = {
    formal: "formeel",
    casual: "informeel",
    friendly: "vriendelijk",
    professional: "professioneel",
  }

  const platformContent: Record<string, any> = {
    linkedin: {
      title: `Professionele ${businessTypes[brief.businessType] || brief.businessType} update`,
      content: `🚀 Belangrijk nieuws van onze ${businessTypes[brief.businessType] || brief.businessType}!\n\n${brief.keyMessages}\n\n${brief.callToAction || "Neem vandaag nog contact met ons op!"}\n\n#${brief.keywords.join(" #")}`,
      metadata: {
        hashtags: brief.keywords.map((k: string) => `#${k}`),
        platformSpecific: {
          useEmojis: true,
          callToAction: brief.callToAction,
        },
      },
    },
    instagram: {
      title: `Instagram post voor ${businessTypes[brief.businessType] || brief.businessType}`,
      content: `✨ ${brief.keyMessages}\n\n${brief.callToAction || "Link in bio! 👆"}\n\n${brief.keywords.map((k: string) => `#${k}`).join(" ")}`,
      metadata: {
        hashtags: brief.keywords.map((k: string) => `#${k}`),
        platformSpecific: {
          requiresImage: true,
          maxLength: 2200,
        },
      },
    },
    facebook: {
      title: `Facebook post voor ${businessTypes[brief.businessType] || brief.businessType}`,
      content: `Hallo vrienden! 👋\n\n${brief.keyMessages}\n\nWe horen graag van jullie in de reacties!\n\n${brief.callToAction || "Bezoek onze pagina voor meer informatie."}`,
      metadata: {
        hashtags: brief.keywords.slice(0, 3).map((k: string) => `#${k}`),
        platformSpecific: {
          encourageEngagement: true,
        },
      },
    },
  }

  const contentTypeTemplates: Record<string, any> = {
    "social-media": platformContent[platform || "linkedin"] || platformContent.linkedin,
    blog: {
      title: `Blog: ${brief.title} - ${tones[brief.tone] || brief.tone} ${businessTypes[brief.businessType] || brief.businessType} artikel`,
      content: `# ${brief.title}\n\n## Inleiding\n\n${brief.keyMessages}\n\n## Waarom dit belangrijk is\n\nAls ${businessTypes[brief.businessType] || brief.businessType} begrijpen wij het belang van kwaliteit en service. ${brief.brandVoice || "Onze missie is om de beste ervaring te bieden aan onze klanten."}\n\n## Conclusie\n\n${brief.callToAction || "Neem contact met ons op voor meer informatie."}\n\n**Trefwoorden:** ${brief.keywords.join(", ")}`,
      metadata: {
        seoKeywords: brief.keywords,
        readingLevel: brief.tone,
      },
    },
    email: {
      title: `Email campagne: ${brief.title}`,
      content: `Onderwerp: ${brief.title}\n\nBeste ${brief.targetAudience},\n\n${brief.keyMessages}\n\n${brief.callToAction || "Klik hier voor meer informatie."}\n\nMet vriendelijke groet,\nHet ${businessTypes[brief.businessType] || brief.businessType} team`,
      metadata: {
        emailSpecific: {
          subject: brief.title,
          preview: brief.keyMessages.substring(0, 100),
        },
      },
    },
  }

  const selectedTemplate = contentTypeTemplates[contentType] || contentTypeTemplates["social-media"]

  // Add additional instructions if provided
  if (additionalInstructions) {
    selectedTemplate.content += `\n\n[Aangepast volgens instructies: ${additionalInstructions}]`
  }

  // Calculate metrics
  const wordCount = selectedTemplate.content.split(" ").length
  const readingTime = Math.ceil(wordCount / 200) // 200 words per minute average
  const seoScore = Math.random() * 40 + 60 // Random score between 60-100
  const engagementScore = Math.random() * 30 + 70 // Random score between 70-100

  return {
    ...selectedTemplate,
    wordCount,
    readingTime,
    seoScore: Math.round(seoScore),
    engagementScore: Math.round(engagementScore),
  }
}