import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

// POST /api/agents/[id]/instructions/validate - Validate writing instructions
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json()
    const { outputFormat, userPromptTemplate } = body

    const validationResults = {
      outputFormat: {
        isValid: true,
        error: null,
        parsedValue: null as any
      },
      userPromptTemplate: {
        isValid: true,
        error: null,
        hasRequiredPlaceholders: false,
        placeholders: [] as string[]
      }
    }

    // Validate output format (should be valid JSON)
    if (outputFormat) {
      try {
        const parsed = JSON.parse(outputFormat)
        validationResults.outputFormat.parsedValue = parsed

        // Check if it has required fields for content generation
        const requiredFields = ["title", "content"]
        const missingFields = requiredFields.filter(field => !(field in parsed))

        if (missingFields.length > 0) {
          validationResults.outputFormat.isValid = false
          validationResults.outputFormat.error = `Missing required fields: ${missingFields.join(", ")}`
        }
      } catch (error) {
        validationResults.outputFormat.isValid = false
        validationResults.outputFormat.error = "Invalid JSON format"
      }
    }

    // Validate user prompt template
    if (userPromptTemplate) {
      const placeholderRegex = /\{(\w+)\}/g
      const matches = [...userPromptTemplate.matchAll(placeholderRegex)]
      const placeholders = matches.map(match => match[1])

      validationResults.userPromptTemplate.placeholders = placeholders
      validationResults.userPromptTemplate.hasRequiredPlaceholders =
        placeholders.includes("topic")

      if (!validationResults.userPromptTemplate.hasRequiredPlaceholders) {
        validationResults.userPromptTemplate.isValid = false
        validationResults.userPromptTemplate.error = "Template must include {topic} placeholder"
      }
    }

    const isOverallValid = validationResults.outputFormat.isValid &&
                          validationResults.userPromptTemplate.isValid

    return NextResponse.json({
      success: true,
      data: {
        isValid: isOverallValid,
        validationResults,
        recommendations: generateRecommendations(validationResults)
      }
    })

  } catch (error) {
    console.error("Error validating writing instructions:", error)
    return NextResponse.json(
      { success: false, error: "Failed to validate writing instructions" },
      { status: 500 }
    )
  }
}

function generateRecommendations(results: any): string[] {
  const recommendations: string[] = []

  if (!results.outputFormat.isValid) {
    recommendations.push("Fix the JSON output format to ensure valid syntax")
  }

  if (!results.userPromptTemplate.hasRequiredPlaceholders) {
    recommendations.push("Add {topic} placeholder to the user prompt template")
  }

  if (results.userPromptTemplate.placeholders.length > 0) {
    const placeholders = results.userPromptTemplate.placeholders
    if (!placeholders.includes("extraInfo")) {
      recommendations.push("Consider adding {extraInfo} placeholder for additional context")
    }
  }

  const outputFormat = results.outputFormat.parsedValue
  if (outputFormat) {
    if (!outputFormat.type) {
      recommendations.push("Consider adding 'type' field to output format for content categorization")
    }
    if (!outputFormat.platform) {
      recommendations.push("Consider adding 'platform' field to output format for platform-specific content")
    }
  }

  if (recommendations.length === 0) {
    recommendations.push("All validations passed! Your configuration looks good.")
  }

  return recommendations
}