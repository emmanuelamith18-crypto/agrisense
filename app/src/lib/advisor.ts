// Rule-based demo advisor. Clearly demo mode — swap with server LLM call in production.
export function generateAdvice(inputs: Record<string, string>): {
  summary: string; soilSuitability: string; irrigation: string; fertilizer: string;
  care: string; risks: string; nextSteps: string; confidence: string;
} {
  const crop = inputs.crop || 'crop';
  const moisture = Number(inputs.moisture || 30);
  const ph = Number(inputs.ph || 6.5);
  const irri = inputs.irrigation || 'Tube Well';

  const moistureMsg = moisture < 20
    ? `Soil moisture ${moisture}% is LOW for ${crop}. Irrigate within 24–48 hrs.`
    : moisture > 60
    ? `Soil moisture ${moisture}% is HIGH. Hold irrigation, check drainage to avoid root stress.`
    : `Soil moisture ${moisture}% is in a healthy range for ${crop}. Maintain schedule.`;

  const phMsg = ph < 5.5
    ? `pH ${ph} is acidic — consider soil test + lime application per local agri officer guidance.`
    : ph > 7.5
    ? `pH ${ph} is alkaline — prefer gypsum/organic matter; avoid blanket chemical doses.`
    : `pH ${ph} suits most cereals. No urgent correction needed.`;

  return {
    summary: `${crop} at ${inputs.stage || 'vegetative stage'} in ${inputs.district || inputs.location || 'your district'}. ${moistureMsg} ${phMsg}`,
    soilSuitability: `${inputs.soil || 'Loamy'} soil is generally suitable for ${crop}. ${phMsg}`,
    irrigation: `${moistureMsg} Method: ${irri}. Prefer early-morning irrigation; use mulching to retain moisture.`,
    fertilizer: `Apply only per soil-test results. For ${crop}, split nitrogen doses; do not exceed local recommended dose. Consult agri expert before pesticides.`,
    care: `Scout twice weekly for ${inputs.symptoms || 'pests/disease (e.g., borers, blight, armyworm)'}. Remove weeds; record observations with dates.`,
    risks: `Weather + pest pressure are key risks. This is general guidance, not locally verified — confirm with nearby agri extension centre for high-risk decisions.`,
    nextSteps: `1) Irrigate/inspect in 2–3 days 2) Log activity 3) Re-check sensor in 1 week. Timeframe: next action within 3–7 days.`,
    confidence: `Medium — based on farmer inputs + rules (demo mode). Measured values treated as facts; rest are assumptions.`,
  };
}
