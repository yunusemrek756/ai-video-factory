-- CreateEnum
CREATE TYPE "SourcePlatform" AS ENUM ('YOUTUBE', 'WEB_SEARCH', 'GOOGLE_TRENDS', 'TIKTOK');

-- CreateEnum
CREATE TYPE "TrendCandidateStatus" AS ENUM ('PENDING', 'SELECTED', 'REJECTED', 'SAVED');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('QUEUED', 'TREND_SCANNING', 'TREND_ANALYSIS', 'TOPIC_SELECTION', 'RESEARCHING', 'CONCEPT_GENERATING', 'SCRIPT_REVIEW', 'VOICE_GENERATING', 'AUDIO_ANALYZING', 'STORYBOARD_BUILDING', 'SCENE_SPEC_GENERATING', 'SCENE_RENDERING', 'TIMELINE_BUILDING', 'RENDERING', 'QUALITY_CHECK', 'REVIEW_REQUIRED', 'COMPLETED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "SourceType" AS ENUM ('ACADEMIC', 'GOVERNMENT', 'NEWS', 'OFFICIAL', 'OTHER');

-- CreateEnum
CREATE TYPE "ConfidenceLevel" AS ENUM ('CONFIRMED', 'SCIENTIFIC_INTERPRETATION', 'HISTORICAL_UNCERTAINTY', 'VISUAL_RECONSTRUCTION');

-- CreateEnum
CREATE TYPE "ScriptStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'APPROVED');

-- CreateEnum
CREATE TYPE "SceneStatus" AS ENUM ('PLANNED', 'RENDERING', 'RENDERED', 'FAILED');

-- CreateEnum
CREATE TYPE "SceneAssetType" AS ENUM ('GLB', 'GLTF', 'TEXTURE', 'IMAGE', 'OTHER');

-- CreateEnum
CREATE TYPE "RenderJobStatus" AS ENUM ('QUEUED', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ProviderName" AS ENUM ('OPENROUTER', 'ELEVENLABS', 'YOUTUBE', 'WEB_SEARCH');

-- CreateEnum
CREATE TYPE "ConnectionTestStatus" AS ENUM ('UNTESTED', 'SUCCESS', 'FAILED');

-- CreateEnum
CREATE TYPE "AgentRole" AS ENUM ('TREND', 'RESEARCH', 'EDITORIAL', 'SCRIPT', 'STORYBOARD', 'AUDIO_PLANNING', 'SCENE_PLANNING', 'CAPTION', 'QUALITY_CONTROL');

-- CreateEnum
CREATE TYPE "LogLevel" AS ENUM ('INFO', 'WARN', 'ERROR');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrendScan" (
    "id" TEXT NOT NULL,
    "triggeredBy" TEXT,
    "categories" TEXT[],
    "status" TEXT NOT NULL DEFAULT 'completed',
    "summary" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrendScan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrendCandidate" (
    "id" TEXT NOT NULL,
    "trendScanId" TEXT NOT NULL,
    "topicName" TEXT NOT NULL,
    "suggestedTitle" TEXT NOT NULL,
    "sourcePlatform" "SourcePlatform" NOT NULL,
    "sourceUrls" TEXT[],
    "engagementMetrics" JSONB NOT NULL,
    "growthVelocity" DOUBLE PRECISION,
    "discoveredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "searchInterest" DOUBLE PRECISION,
    "relevanceReason" TEXT NOT NULL,
    "storytellingAngle" TEXT NOT NULL,
    "visualPotential" DOUBLE PRECISION NOT NULL,
    "competitionEstimate" DOUBLE PRECISION NOT NULL,
    "factCheckConfidence" DOUBLE PRECISION NOT NULL,
    "estimatedProductionCost" DECIMAL(10,2) NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "scoreBreakdown" JSONB NOT NULL,
    "status" "TrendCandidateStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrendCandidate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrendSnapshot" (
    "id" TEXT NOT NULL,
    "trendCandidateId" TEXT NOT NULL,
    "capturedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "views" INTEGER,
    "likes" INTEGER,
    "comments" INTEGER,
    "metrics" JSONB NOT NULL,

    CONSTRAINT "TrendSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "trendCandidateId" TEXT,
    "title" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "status" "ProjectStatus" NOT NULL DEFAULT 'QUEUED',
    "estimatedCost" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "actualCost" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResearchSource" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "sourceType" "SourceType" NOT NULL,
    "publicationDate" TIMESTAMP(3),
    "retrievedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "summary" TEXT,

    CONSTRAINT "ResearchSource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FactualClaim" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "researchSourceId" TEXT,
    "claim" TEXT NOT NULL,
    "confidenceLevel" "ConfidenceLevel" NOT NULL,
    "sourceUrl" TEXT,
    "publicationDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FactualClaim_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VideoConcept" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "englishTitle" TEXT NOT NULL,
    "openingHook" TEXT NOT NULL,
    "mainAngle" TEXT NOT NULL,
    "audienceInterest" TEXT NOT NULL,
    "approxDurationSec" INTEGER NOT NULL,
    "visualApproach" TEXT NOT NULL,
    "finalReveal" TEXT NOT NULL,
    "sourceNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VideoConcept_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Script" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "videoConceptId" TEXT NOT NULL,
    "status" "ScriptStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Script_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScriptVersion" (
    "id" TEXT NOT NULL,
    "scriptId" TEXT NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "narrationText" TEXT NOT NULL,
    "wordCount" INTEGER NOT NULL,
    "createdBy" TEXT NOT NULL DEFAULT 'AI',
    "modelUsed" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ScriptVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Storyboard" (
    "id" TEXT NOT NULL,
    "scriptId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Storyboard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScenePlan" (
    "id" TEXT NOT NULL,
    "storyboardId" TEXT NOT NULL,
    "sceneKey" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "purpose" TEXT NOT NULL,
    "narrationPassage" TEXT NOT NULL,
    "visualDescription" TEXT NOT NULL,
    "mainObjects" JSONB NOT NULL,
    "characterRequirements" JSONB NOT NULL,
    "environment" TEXT NOT NULL,
    "cameraAngle" TEXT NOT NULL,
    "cameraMovement" TEXT NOT NULL,
    "animationActions" JSONB NOT NULL,
    "lighting" TEXT NOT NULL,
    "captionSuggestions" JSONB NOT NULL,
    "soundEffectSuggestions" JSONB NOT NULL,
    "approxDurationSec" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ScenePlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Scene" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "scenePlanId" TEXT,
    "sceneIndex" INTEGER NOT NULL,
    "startFrame" INTEGER NOT NULL,
    "endFrame" INTEGER NOT NULL,
    "template" TEXT NOT NULL,
    "environment" TEXT NOT NULL,
    "objects" JSONB NOT NULL,
    "camera" JSONB NOT NULL,
    "actions" JSONB NOT NULL,
    "status" "SceneStatus" NOT NULL DEFAULT 'PLANNED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Scene_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SceneAsset" (
    "id" TEXT NOT NULL,
    "sceneId" TEXT NOT NULL,
    "assetType" "SceneAssetType" NOT NULL,
    "path" TEXT NOT NULL,
    "metadata" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SceneAsset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AudioAsset" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "scriptId" TEXT,
    "scriptVersionId" TEXT,
    "provider" TEXT NOT NULL DEFAULT 'ELEVENLABS',
    "voiceId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "settings" JSONB NOT NULL,
    "filePath" TEXT,
    "durationSec" DOUBLE PRECISION,
    "cost" DECIMAL(10,4) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AudioAsset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WordAlignment" (
    "id" TEXT NOT NULL,
    "audioAssetId" TEXT NOT NULL,
    "word" TEXT NOT NULL,
    "startTimeSec" DOUBLE PRECISION NOT NULL,
    "endTimeSec" DOUBLE PRECISION NOT NULL,
    "confidence" DOUBLE PRECISION,

    CONSTRAINT "WordAlignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CaptionSegment" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "audioAssetId" TEXT NOT NULL,
    "startFrame" INTEGER NOT NULL,
    "endFrame" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "words" JSONB NOT NULL,
    "style" JSONB NOT NULL,
    "groupIndex" INTEGER NOT NULL,

    CONSTRAINT "CaptionSegment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RenderJob" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "status" "RenderJobStatus" NOT NULL DEFAULT 'QUEUED',
    "progress" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "outputFormat" JSONB NOT NULL,
    "errorMessage" TEXT,
    "cost" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "queuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "RenderJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeneratedVideo" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "renderJobId" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "thumbnailPath" TEXT,
    "durationSec" DOUBLE PRECISION NOT NULL,
    "fileSizeBytes" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GeneratedVideo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProviderConfiguration" (
    "id" TEXT NOT NULL,
    "provider" "ProviderName" NOT NULL,
    "encryptedApiKey" TEXT,
    "config" JSONB NOT NULL DEFAULT '{}',
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "lastTestedAt" TIMESTAMP(3),
    "lastTestStatus" "ConnectionTestStatus" NOT NULL DEFAULT 'UNTESTED',
    "lastTestMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProviderConfiguration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ModelConfiguration" (
    "id" TEXT NOT NULL,
    "agentRole" "AgentRole" NOT NULL,
    "modelId" TEXT NOT NULL,
    "fallbackModelId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ModelConfiguration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApiUsage" (
    "id" TEXT NOT NULL,
    "provider" "ProviderName" NOT NULL,
    "projectId" TEXT,
    "agentRole" "AgentRole",
    "inputTokens" INTEGER,
    "outputTokens" INTEGER,
    "characters" INTEGER,
    "costUsd" DECIMAL(10,4) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApiUsage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ActivityLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "projectId" TEXT,
    "level" "LogLevel" NOT NULL DEFAULT 'INFO',
    "message" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ActivityLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Project_trendCandidateId_key" ON "Project"("trendCandidateId");

-- CreateIndex
CREATE UNIQUE INDEX "ScriptVersion_scriptId_versionNumber_key" ON "ScriptVersion"("scriptId", "versionNumber");

-- CreateIndex
CREATE UNIQUE INDEX "ScenePlan_storyboardId_sceneKey_key" ON "ScenePlan"("storyboardId", "sceneKey");

-- CreateIndex
CREATE UNIQUE INDEX "Scene_scenePlanId_key" ON "Scene"("scenePlanId");

-- CreateIndex
CREATE UNIQUE INDEX "Scene_projectId_sceneIndex_key" ON "Scene"("projectId", "sceneIndex");

-- CreateIndex
CREATE UNIQUE INDEX "GeneratedVideo_renderJobId_key" ON "GeneratedVideo"("renderJobId");

-- CreateIndex
CREATE UNIQUE INDEX "ProviderConfiguration_provider_key" ON "ProviderConfiguration"("provider");

-- CreateIndex
CREATE UNIQUE INDEX "ModelConfiguration_agentRole_key" ON "ModelConfiguration"("agentRole");

-- CreateIndex
CREATE INDEX "ActivityLog_createdAt_idx" ON "ActivityLog"("createdAt");

-- AddForeignKey
ALTER TABLE "TrendScan" ADD CONSTRAINT "TrendScan_triggeredBy_fkey" FOREIGN KEY ("triggeredBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrendCandidate" ADD CONSTRAINT "TrendCandidate_trendScanId_fkey" FOREIGN KEY ("trendScanId") REFERENCES "TrendScan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrendSnapshot" ADD CONSTRAINT "TrendSnapshot_trendCandidateId_fkey" FOREIGN KEY ("trendCandidateId") REFERENCES "TrendCandidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_trendCandidateId_fkey" FOREIGN KEY ("trendCandidateId") REFERENCES "TrendCandidate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResearchSource" ADD CONSTRAINT "ResearchSource_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FactualClaim" ADD CONSTRAINT "FactualClaim_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FactualClaim" ADD CONSTRAINT "FactualClaim_researchSourceId_fkey" FOREIGN KEY ("researchSourceId") REFERENCES "ResearchSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoConcept" ADD CONSTRAINT "VideoConcept_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Script" ADD CONSTRAINT "Script_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Script" ADD CONSTRAINT "Script_videoConceptId_fkey" FOREIGN KEY ("videoConceptId") REFERENCES "VideoConcept"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScriptVersion" ADD CONSTRAINT "ScriptVersion_scriptId_fkey" FOREIGN KEY ("scriptId") REFERENCES "Script"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Storyboard" ADD CONSTRAINT "Storyboard_scriptId_fkey" FOREIGN KEY ("scriptId") REFERENCES "Script"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScenePlan" ADD CONSTRAINT "ScenePlan_storyboardId_fkey" FOREIGN KEY ("storyboardId") REFERENCES "Storyboard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Scene" ADD CONSTRAINT "Scene_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Scene" ADD CONSTRAINT "Scene_scenePlanId_fkey" FOREIGN KEY ("scenePlanId") REFERENCES "ScenePlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SceneAsset" ADD CONSTRAINT "SceneAsset_sceneId_fkey" FOREIGN KEY ("sceneId") REFERENCES "Scene"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AudioAsset" ADD CONSTRAINT "AudioAsset_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AudioAsset" ADD CONSTRAINT "AudioAsset_scriptId_fkey" FOREIGN KEY ("scriptId") REFERENCES "Script"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AudioAsset" ADD CONSTRAINT "AudioAsset_scriptVersionId_fkey" FOREIGN KEY ("scriptVersionId") REFERENCES "ScriptVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WordAlignment" ADD CONSTRAINT "WordAlignment_audioAssetId_fkey" FOREIGN KEY ("audioAssetId") REFERENCES "AudioAsset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaptionSegment" ADD CONSTRAINT "CaptionSegment_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaptionSegment" ADD CONSTRAINT "CaptionSegment_audioAssetId_fkey" FOREIGN KEY ("audioAssetId") REFERENCES "AudioAsset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RenderJob" ADD CONSTRAINT "RenderJob_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeneratedVideo" ADD CONSTRAINT "GeneratedVideo_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeneratedVideo" ADD CONSTRAINT "GeneratedVideo_renderJobId_fkey" FOREIGN KEY ("renderJobId") REFERENCES "RenderJob"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApiUsage" ADD CONSTRAINT "ApiUsage_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActivityLog" ADD CONSTRAINT "ActivityLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActivityLog" ADD CONSTRAINT "ActivityLog_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;
