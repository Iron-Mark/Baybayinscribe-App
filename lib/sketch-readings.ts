import type { InferenceResult } from "@/types/type.inference";

const OVERLAP = 0.5;
const SYLLABLE_SHARE = 0.85;

const SYLLABLES: Record<string, readonly string[]> = {
  b: ["ba", "be_bi", "bo_bu"],
  d_r: ["da_ra", "de_di_re_ri", "do_du_ro_ru"],
  g: ["ga", "ge_gi", "go_gu"],
  h: ["ha", "he_hi", "ho_hu"],
  k: ["ka", "ke_ki", "ko_ku"],
  l: ["la", "le_li", "lo_lu"],
  m: ["ma", "me_mi", "mo_mu"],
  n: ["na", "ne_ni", "no_nu"],
  ng: ["nga", "nge_ngi", "ngo_ngu"],
  p: ["pa", "pe_pi", "po_pu"],
  s: ["sa", "se_si", "so_su"],
  t: ["ta", "te_ti", "to_tu"],
  w: ["wa", "we_wi", "wo_wu"],
  y: ["ya", "ye_yi", "yo_yu"],
};

function boxArea(box: InferenceResult) {
  return Math.max(0, box.width) * Math.max(0, box.height);
}

function overlapRatio(a: InferenceResult, b: InferenceResult) {
  const overlapWidth = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const overlapHeight = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  const intersection = Math.max(0, overlapWidth) * Math.max(0, overlapHeight);
  const union = boxArea(a) + boxArea(b) - intersection;
  if (union <= 0) return 0;
  return intersection / union;
}

function preferSyllable(winner: InferenceResult, suppressed: InferenceResult[]) {
  const family = SYLLABLES[winner.className];
  if (!family) return winner;
  const floor = winner.confidence * SYLLABLE_SHARE;
  let best: InferenceResult | undefined;
  for (const other of suppressed) {
    if (!family.includes(other.className)) continue;
    if (other.confidence < floor) continue;
    if (overlapRatio(winner, other) < OVERLAP) continue;
    if (!best || other.confidence > best.confidence) best = other;
  }
  return best ?? winner;
}

export function selectReadings(
  results: InferenceResult[],
  options: { sketch: boolean }
): InferenceResult[] {
  const ranked = [...results].sort((a, b) => b.confidence - a.confidence);
  const kept: InferenceResult[] = [];
  const suppressed: InferenceResult[] = [];
  for (const box of ranked) {
    if (kept.some((winner) => overlapRatio(winner, box) >= OVERLAP)) suppressed.push(box);
    else kept.push(box);
  }
  const chosen = options.sketch ? kept.map((winner) => preferSyllable(winner, suppressed)) : kept;
  return chosen.sort((a, b) => a.x - b.x);
}
