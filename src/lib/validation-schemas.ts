import { z } from "zod"

// Content Brief validation schemas
export const createContentBriefSchema = z.object({
  title: z.string().min(1, "Title is required"),
  businessType: z.string().min(1, "Business type is required"),
  targetAudience: z.string().min(1, "Target audience is required"),
  contentType: z.string().min(1, "Content type is required"),
  tone: z.string().min(1, "Tone is required"),
  keyMessages: z.string().min(1, "Key messages are required"),
  callToAction: z.string().optional(),
  keywords: z.array(z.string()).min(1, "At least one keyword is required"),
  brandVoice: z.string().optional(),
  constraints: z.string().optional(),
  language: z.string().default("nl"),
})

export const updateContentBriefSchema = createContentBriefSchema.partial()

// Content validation schemas
export const createContentSchema = z.object({
  briefId: z.string().min(1, "Brief ID is required"),
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  contentType: z.string().min(1, "Content type is required"),
  platform: z.string().optional(),
  language: z.string().default("nl"),
  tone: z.string().min(1, "Tone is required"),
  wordCount: z.number().optional(),
  readingTime: z.number().optional(),
  seoScore: z.number().min(0).max(100).optional(),
  engagementScore: z.number().min(0).max(100).optional(),
  metadata: z.record(z.any()).optional(),
  isTemplate: z.boolean().default(false),
})

export const updateContentSchema = createContentSchema.partial()

// Campaign validation schemas
export const createCampaignSchema = z.object({
  briefId: z.string().optional(),
  name: z.string().min(1, "Campaign name is required"),
  description: z.string().min(1, "Description is required"),
  targetMarket: z.string().min(1, "Target market is required"),
  startDate: z.string().transform((str) => new Date(str)),
  endDate: z.string().transform((str) => new Date(str)).optional(),
  budget: z.number().positive().optional(),
  currency: z.string().default("EUR"),
  platforms: z.array(z.string()).min(1, "At least one platform is required"),
  objectives: z.string().min(1, "Objectives are required"),
  kpis: z.array(z.string()).min(1, "At least one KPI is required"),
})

export const updateCampaignSchema = createCampaignSchema.partial()

// Media Asset validation schemas
export const createMediaAssetSchema = z.object({
  briefId: z.string().optional(),
  contentId: z.string().optional(),
  campaignId: z.string().optional(),
  fileName: z.string().min(1, "File name is required"),
  originalName: z.string().min(1, "Original name is required"),
  fileType: z.string().min(1, "File type is required"),
  mimeType: z.string().min(1, "MIME type is required"),
  fileSize: z.number().positive("File size must be positive"),
  fileUrl: z.string().url("Valid file URL is required"),
  thumbnailUrl: z.string().url().optional(),
  altText: z.string().optional(),
  description: z.string().optional(),
  tags: z.array(z.string()).default([]),
  dimensions: z.record(z.any()).optional(),
  duration: z.number().optional(),
  language: z.string().default("nl"),
  usage: z.string().default("content"),
})

export const updateMediaAssetSchema = createMediaAssetSchema.partial()

// Approval Flow validation schemas
export const createApprovalFlowSchema = z.object({
  contentId: z.string().min(1, "Content ID is required"),
  approverEmail: z.string().email("Valid email is required"),
  approverName: z.string().optional(),
  stepNumber: z.number().positive("Step number must be positive"),
  stepName: z.string().min(1, "Step name is required"),
  deadline: z.string().transform((str) => new Date(str)).optional(),
  isRequired: z.boolean().default(true),
})

export const updateApprovalFlowSchema = z.object({
  status: z.enum(["pending", "approved", "rejected", "skipped"]),
  feedback: z.string().optional(),
})

// Campaign Content validation schemas
export const createCampaignContentSchema = z.object({
  campaignId: z.string().min(1, "Campaign ID is required"),
  contentId: z.string().min(1, "Content ID is required"),
  scheduledAt: z.string().transform((str) => new Date(str)).optional(),
})

export const updateCampaignContentSchema = z.object({
  scheduledAt: z.string().transform((str) => new Date(str)).optional(),
  publishedAt: z.string().transform((str) => new Date(str)).optional(),
  performance: z.record(z.any()).optional(),
  status: z.enum(["scheduled", "published", "paused"]).optional(),
})

// Search and filter schemas
export const contentFilterSchema = z.object({
  briefId: z.string().optional(),
  contentType: z.string().optional(),
  platform: z.string().optional(),
  language: z.string().optional(),
  status: z.string().optional(),
  tone: z.string().optional(),
  isTemplate: z.boolean().optional(),
  page: z.number().positive().default(1),
  limit: z.number().positive().max(100).default(20),
})

export const campaignFilterSchema = z.object({
  briefId: z.string().optional(),
  status: z.string().optional(),
  targetMarket: z.string().optional(),
  startDate: z.string().transform((str) => new Date(str)).optional(),
  endDate: z.string().transform((str) => new Date(str)).optional(),
  page: z.number().positive().default(1),
  limit: z.number().positive().max(100).default(20),
})

// AI Content Generation schemas
export const generateContentSchema = z.object({
  briefId: z.string().min(1, "Brief ID is required"),
  contentType: z.string().min(1, "Content type is required"),
  platform: z.string().optional(),
  additionalInstructions: z.string().optional(),
  variations: z.number().min(1).max(5).default(1),
})

// Type exports for TypeScript
export type CreateContentBrief = z.infer<typeof createContentBriefSchema>
export type UpdateContentBrief = z.infer<typeof updateContentBriefSchema>
export type CreateContent = z.infer<typeof createContentSchema>
export type UpdateContent = z.infer<typeof updateContentSchema>
export type CreateCampaign = z.infer<typeof createCampaignSchema>
export type UpdateCampaign = z.infer<typeof updateCampaignSchema>
export type CreateMediaAsset = z.infer<typeof createMediaAssetSchema>
export type UpdateMediaAsset = z.infer<typeof updateMediaAssetSchema>
export type CreateApprovalFlow = z.infer<typeof createApprovalFlowSchema>
export type UpdateApprovalFlow = z.infer<typeof updateApprovalFlowSchema>
export type CreateCampaignContent = z.infer<typeof createCampaignContentSchema>
export type UpdateCampaignContent = z.infer<typeof updateCampaignContentSchema>
export type ContentFilter = z.infer<typeof contentFilterSchema>
export type CampaignFilter = z.infer<typeof campaignFilterSchema>
export type GenerateContent = z.infer<typeof generateContentSchema>