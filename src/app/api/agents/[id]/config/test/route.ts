import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import OpenAI from "openai"

const prisma = new PrismaClient()

// POST /api/agents/[id]/config/test - Test technical configuration with sample prompt
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params

    // Get the agent's technical configuration
    const config = await prisma.technicalConfig.findUnique({
      where: { agentId: resolvedParams.id }
    })

    if (!config) {
      return NextResponse.json(
        { success: false, error: "Technical configuration not found" },
        { status: 404 }
      )
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })

    const testPrompt = "Test prompt: Generate a brief description of Dutch cuisine in 50 words."

    const startTime = Date.now()

    try {
      const completion = await openai.chat.completions.create({
        model: config.model,
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that responds concisely."
          },
          {
            role: "user",
            content: testPrompt
          }
        ],
        temperature: config.temperature,
        max_tokens: Math.min(config.maxTokens, 150), // Limit for test
        response_format: config.responseFormat === "json_object"
          ? { type: "json_object" }
          : undefined
      })

      const responseTime = Date.now() - startTime
      const usage = completion.usage

      return NextResponse.json({
        success: true,
        data: {
          config: {
            model: config.model,
            temperature: config.temperature,
            maxTokens: config.maxTokens,
            responseFormat: config.responseFormat
          },
          testResult: {
            prompt: testPrompt,
            response: completion.choices[0]?.message?.content || "No response",
            responseTime: `${responseTime}ms`,
            usage: {
              promptTokens: usage?.prompt_tokens || 0,
              completionTokens: usage?.completion_tokens || 0,
              totalTokens: usage?.total_tokens || 0
            },
            finishReason: completion.choices[0]?.finish_reason || "unknown"
          }
        },
        message: "Configuration test completed successfully"
      })

    } catch (apiError: any) {
      return NextResponse.json({
        success: false,
        data: {
          config: {
            model: config.model,
            temperature: config.temperature,
            maxTokens: config.maxTokens,
            responseFormat: config.responseFormat
          },
          testResult: {
            prompt: testPrompt,
            error: apiError.message || "OpenAI API error",
            errorType: apiError.code || "unknown_error"
          }
        },
        error: "Configuration test failed",
        message: `OpenAI API Error: ${apiError.message}`
      }, { status: 400 })
    }

  } catch (error) {
    console.error("Error testing technical config:", error)
    return NextResponse.json(
      { success: false, error: "Failed to test technical configuration" },
      { status: 500 }
    )
  }
}