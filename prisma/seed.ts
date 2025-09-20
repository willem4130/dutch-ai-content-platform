import { PrismaClient } from '@prisma/client'
import {
  CATEGORY_PROMPTS_CONFIG,
  TECHNICAL_CONFIG,
  WRITING_INSTRUCTIONS,
  USER_PROMPT_TEMPLATE
} from '../src/lib/prompts-config.js'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Create default AI agent
  const defaultAgent = await prisma.aIAgent.upsert({
    where: { id: 'default-agent' },
    update: {},
    create: {
      id: 'default-agent',
      name: 'Default Dutch Content Agent',
      description: 'Standaard AI agent voor Nederlandse content generatie op goeduitje.nl',
      companyId: null, // Global default
      isDefault: true,
      isActive: true,
    },
  })

  console.log('✅ Created default agent:', defaultAgent.name)

  // Create technical configuration
  const technicalConfig = await prisma.technicalConfig.upsert({
    where: { agentId: defaultAgent.id },
    update: {
      model: TECHNICAL_CONFIG.model,
      temperature: TECHNICAL_CONFIG.temperature,
      maxTokens: TECHNICAL_CONFIG.maxTokens,
      responseFormat: TECHNICAL_CONFIG.responseFormat,
    },
    create: {
      agentId: defaultAgent.id,
      model: TECHNICAL_CONFIG.model,
      temperature: TECHNICAL_CONFIG.temperature,
      maxTokens: TECHNICAL_CONFIG.maxTokens,
      responseFormat: TECHNICAL_CONFIG.responseFormat,
      isDefault: true,
    },
  })

  console.log('✅ Created technical config for model:', technicalConfig.model)

  // Create writing instructions
  const writingInstructions = await prisma.writingInstructions.upsert({
    where: { agentId: defaultAgent.id },
    update: {
      userPromptTemplate: USER_PROMPT_TEMPLATE,
      contentRequirements: WRITING_INSTRUCTIONS.contentRequirements.join(','),
      languageGuidelines: WRITING_INSTRUCTIONS.languageGuidelines.join(','),
      seoOptimization: WRITING_INSTRUCTIONS.seoOptimization.join(','),
      outputFormat: JSON.stringify(WRITING_INSTRUCTIONS.outputFormat),
    },
    create: {
      agentId: defaultAgent.id,
      userPromptTemplate: USER_PROMPT_TEMPLATE,
      contentRequirements: WRITING_INSTRUCTIONS.contentRequirements.join(','),
      languageGuidelines: WRITING_INSTRUCTIONS.languageGuidelines.join(','),
      seoOptimization: WRITING_INSTRUCTIONS.seoOptimization.join(','),
      outputFormat: JSON.stringify(WRITING_INSTRUCTIONS.outputFormat),
      isDefault: true,
    },
  })

  console.log('✅ Created writing instructions')

  // Create category prompts
  let createdPrompts = 0
  for (const [category, config] of Object.entries(CATEGORY_PROMPTS_CONFIG)) {
    const categoryPrompt = await prisma.categoryPrompt.upsert({
      where: {
        agentId_category: {
          agentId: defaultAgent.id,
          category: category,
        },
      },
      update: {
        name: config.name,
        icon: config.icon,
        description: config.description,
        prompt: config.prompt,
        keyPoints: config.keyPoints.join(','),
        tone: config.tone,
        focus: config.focus,
      },
      create: {
        agentId: defaultAgent.id,
        category: category,
        name: config.name,
        icon: config.icon,
        description: config.description,
        prompt: config.prompt,
        keyPoints: config.keyPoints.join(','),
        tone: config.tone,
        focus: config.focus,
        isDefault: true,
      },
    })

    createdPrompts++
    console.log(`✅ Created prompt for category: ${categoryPrompt.name}`)
  }

  console.log(`🎉 Seed completed! Created ${createdPrompts} category prompts`)
  console.log(`   Default agent ID: ${defaultAgent.id}`)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Seed failed:', e)
    await prisma.$disconnect()
    process.exit(1)
  })