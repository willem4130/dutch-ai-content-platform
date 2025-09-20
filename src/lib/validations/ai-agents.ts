import { z } from "zod"

// AI Agent validation schemas
export const AIAgentSchema = z.object({
  id: z.string().cuid().optional(),
  name: z.string().min(1, "Agent name is required").max(100, "Agent name too long"),
  description: z.string().max(500, "Description too long").optional(),
  companyId: z.string().cuid().nullable().optional(),
  isDefault: z.boolean().default(false),
  isActive: z.boolean().default(true),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
})

export const CreateAIAgentSchema = AIAgentSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})

export const UpdateAIAgentSchema = AIAgentSchema.partial().omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})

// Category Prompt validation schemas
export const CategoryPromptSchema = z.object({
  id: z.string().cuid().optional(),
  agentId: z.string().cuid(),
  category: z.string().min(1, "Category is required"),
  name: z.string().min(1, "Name is required").max(100, "Name too long"),
  icon: z.string().min(1, "Icon is required"),
  description: z.string().min(1, "Description is required").max(500, "Description too long"),
  prompt: z.string().min(1, "Prompt is required").max(5000, "Prompt too long"),
  keyPoints: z.string(), // Comma-separated values
  tone: z.string().min(1, "Tone is required"),
  focus: z.string().min(1, "Focus is required"),
  isDefault: z.boolean().default(false),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
})

export const CreateCategoryPromptSchema = CategoryPromptSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})

export const UpdateCategoryPromptSchema = CategoryPromptSchema.partial().omit({
  id: true,
  agentId: true,
  createdAt: true,
  updatedAt: true,
})

// Technical Configuration validation schemas
export const TechnicalConfigSchema = z.object({
  id: z.string().cuid().optional(),
  agentId: z.string().cuid(),
  model: z.string().min(1, "Model is required"),
  temperature: z.number().min(0, "Temperature must be >= 0").max(2, "Temperature must be <= 2"),
  maxTokens: z.number().min(1, "Max tokens must be > 0").max(10000, "Max tokens too high"),
  responseFormat: z.string().min(1, "Response format is required"),
  isDefault: z.boolean().default(false),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
})

export const CreateTechnicalConfigSchema = TechnicalConfigSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})

export const UpdateTechnicalConfigSchema = TechnicalConfigSchema.partial().omit({
  id: true,
  agentId: true,
  createdAt: true,
  updatedAt: true,
})

// Writing Instructions validation schemas
export const WritingInstructionsSchema = z.object({
  id: z.string().cuid().optional(),
  agentId: z.string().cuid(),
  userPromptTemplate: z.string().min(1, "User prompt template is required"),
  contentRequirements: z.string(), // Comma-separated values
  languageGuidelines: z.string(), // Comma-separated values
  seoOptimization: z.string(), // Comma-separated values
  outputFormat: z.string().refine(
    (val) => {
      try {
        JSON.parse(val)
        return true
      } catch {
        return false
      }
    },
    { message: "Output format must be valid JSON" }
  ),
  isDefault: z.boolean().default(false),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
})

export const CreateWritingInstructionsSchema = WritingInstructionsSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})

export const UpdateWritingInstructionsSchema = WritingInstructionsSchema.partial().omit({
  id: true,
  agentId: true,
  createdAt: true,
  updatedAt: true,
})

// Company validation schemas
export const CompanySchema = z.object({
  id: z.string().cuid().optional(),
  name: z.string().min(1, "Company name is required").max(200, "Company name too long"),
  subdomain: z.string().min(1, "Subdomain is required").max(50, "Subdomain too long").optional(),
  settings: z.string().refine(
    (val) => {
      if (!val) return true
      try {
        JSON.parse(val)
        return true
      } catch {
        return false
      }
    },
    { message: "Settings must be valid JSON" }
  ).optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
})

export const CreateCompanySchema = CompanySchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})

export const UpdateCompanySchema = CompanySchema.partial().omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})

// Request/Response schemas for API endpoints
export const DuplicateAgentRequestSchema = z.object({
  name: z.string().min(1, "New agent name is required"),
  description: z.string().optional(),
  copyPrompts: z.boolean().default(true),
  copyConfig: z.boolean().default(true),
  copyInstructions: z.boolean().default(true),
})

export const ResetAgentRequestSchema = z.object({
  resetType: z.enum(["all", "prompts", "config", "instructions"]),
  confirmReset: z.boolean().refine(val => val === true, {
    message: "Reset confirmation required"
  }),
})

// Helper functions for parsing comma-separated values
export const parseCommaSeparated = (value: string): string[] => {
  return value.split(",").map(item => item.trim()).filter(item => item.length > 0)
}

export const joinCommaSeparated = (values: string[]): string => {
  return values.filter(value => value.trim().length > 0).join(",")
}

// Type exports
export type AIAgent = z.infer<typeof AIAgentSchema>
export type CreateAIAgent = z.infer<typeof CreateAIAgentSchema>
export type UpdateAIAgent = z.infer<typeof UpdateAIAgentSchema>

export type CategoryPrompt = z.infer<typeof CategoryPromptSchema>
export type CreateCategoryPrompt = z.infer<typeof CreateCategoryPromptSchema>
export type UpdateCategoryPrompt = z.infer<typeof UpdateCategoryPromptSchema>

export type TechnicalConfig = z.infer<typeof TechnicalConfigSchema>
export type CreateTechnicalConfig = z.infer<typeof CreateTechnicalConfigSchema>
export type UpdateTechnicalConfig = z.infer<typeof UpdateTechnicalConfigSchema>

export type WritingInstructions = z.infer<typeof WritingInstructionsSchema>
export type CreateWritingInstructions = z.infer<typeof CreateWritingInstructionsSchema>
export type UpdateWritingInstructions = z.infer<typeof UpdateWritingInstructionsSchema>

export type Company = z.infer<typeof CompanySchema>
export type CreateCompany = z.infer<typeof CreateCompanySchema>
export type UpdateCompany = z.infer<typeof UpdateCompanySchema>

export type DuplicateAgentRequest = z.infer<typeof DuplicateAgentRequestSchema>
export type ResetAgentRequest = z.infer<typeof ResetAgentRequestSchema>