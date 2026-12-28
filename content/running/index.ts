// ============================================================
//  EDIT THIS FOLDER TO UPDATE THE RUNNING PAGES
// ============================================================
//
//  To add a year:
//    1. Add its runs to runs.ts
//    2. Copy 2026.ts to a new file, and rewrite the chapters
//    3. Add it to the top of the list below
//  It then appears on /running and gets its own page at /running/<year>.
// ============================================================

import type { RunningYear } from "@/lib/running";
import { year2026 } from "./2026";

export { runs } from "./runs";

// Newest first.
export const runningYears: RunningYear[] = [year2026];
