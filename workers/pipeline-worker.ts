import "dotenv/config";
import { Worker } from "bullmq";
import { redis } from "@/lib/redis";
import { PIPELINE_QUEUE_NAME, type PipelineJobData } from "@/lib/queue/pipeline";

// Stage processors land with the milestones that implement each agent
// (Research Agent, Script Agent, Scene Agent, Render worker, ...).
// This worker only proves the queue/connection infrastructure works end to end.
const worker = new Worker<PipelineJobData>(
  PIPELINE_QUEUE_NAME,
  async (job) => {
    throw new Error(
      `No processor implemented yet for pipeline stage "${job.data.stage}"`
    );
  },
  { connection: redis }
);

worker.on("ready", () => {
  console.log(`[pipeline-worker] listening on queue "${PIPELINE_QUEUE_NAME}"`);
});

worker.on("failed", (job, err) => {
  console.error(`[pipeline-worker] job ${job?.id} failed:`, err.message);
});
