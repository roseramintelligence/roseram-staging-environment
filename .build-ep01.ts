import dotenv from "dotenv";
dotenv.config();
import { ROSERAM_TRAINING_LESSONS } from "./src/data/roseramTrainingCatalog.ts";
import { runOneHourProductionPipeline } from "./src/lib/trainingDeepDiveEngine.ts";

async function main() {
  const stopAfter = process.argv[2] ? Number(process.argv[2]) : undefined;
  const ep01 = ROSERAM_TRAINING_LESSONS[0];
  const t0 = Date.now();
  const res = await runOneHourProductionPipeline(ep01, ep01.themeId, {
    stopAfterNewChunks: stopAfter,
  });
  console.log(`Pass done in ${((Date.now() - t0) / 1000).toFixed(1)}s:`, JSON.stringify(res));
}
main().catch((e) => { console.error(e); process.exit(1); });
