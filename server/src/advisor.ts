// Rule-based demo advisor (mirrors frontend). Production: POST to LLM_ENDPOINT server-side.
export function ruleAdvice(inputs: Record<string, string>) {
  const crop = inputs.crop || 'crop';
  const moisture = Number(inputs.moisture || 30);
  const ph = Number(inputs.ph || 6.5);
  const irri = inputs.irrigation || 'Tube Well';
  const moistureMsg = moisture < 20
    ? `Soil moisture ${moisture}% is LOW for ${crop}. Irrigate within 24–48 hrs.`
    : moisture > 60
      ? `Soil moisture ${moisture}% is HIGH. Hold irrigation, check drainage.`
      : `Soil moisture ${moisture}% is healthy for ${crop}. Maintain schedule.`;
  const phMsg = ph < 5.5
    ? `pH ${ph} is acidic — soil test + lime per local officer guidance.`
    : ph > 7.5
      ? `pH ${ph} is alkaline — prefer gypsum/organic matter.`
      : `pH ${ph} suits most cereals.`;
  return {
    summary: `${crop} at ${inputs.stage || 'vegetative stage'} in ${inputs.district || inputs.location || 'your district'}. ${moistureMsg} ${phMsg}`,
    soilSuitability: `${inputs.soil || 'Loamy'} soil generally suits ${crop}. ${phMsg}`,
    irrigation: `${moistureMsg} Method: ${irri}. Prefer early-morning irrigation.`,
    fertilizer: `Apply only per soil-test results. Split nitrogen for ${crop}; confirm chemical doses with local experts.`,
    care: `Scout twice weekly for ${inputs.symptoms || 'pests/disease'}. Log observations with dates.`,
    risks: `General guidance, not locally verified — confirm high-risk decisions with agri extension.`,
    nextSteps: `1) Irrigate/inspect in 2–3 days 2) Log activity 3) Re-check sensor in 1 week.`,
    confidence: `Medium — demo rules. Measured values are facts; rest are assumptions.`,
  };
}

export async function llmAdvice(inputs: Record<string, string>): Promise<{ data: ReturnType<typeof ruleAdvice>; demoMode: boolean }> {
  const url = process.env.LLM_ENDPOINT;
  const key = process.env.LLM_API_KEY;
  if (url && key) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 25000);
      const r = await fetch(url, {
        method: 'POST', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: process.env.LLM_MODEL ?? 'default',
          messages: [
            { role: 'system', content: 'You are an agronomy assistant for Indian smallholders. Ground advice in given inputs. Never invent sensor/weather/market readings. Distinguish facts from assumptions. No universal pesticide dosages; recommend local expert for high-risk decisions. Return JSON with keys: summary, soilSuitability, irrigation, fertilizer, care, risks, nextSteps, confidence.' },
            { role: 'user', content: JSON.stringify(inputs) },
          ],
        }),
      });
      clearTimeout(t);
      if (!r.ok) throw new Error('llm ' + r.status);
      const j = await r.json();
      const text: string = j.choices?.[0]?.message?.content ?? JSON.stringify(j);
      try {
        const parsed = JSON.parse(text);
        return { data: { ...ruleAdvice(inputs), ...parsed }, demoMode: false };
      } catch { return { data: { ...ruleAdvice(inputs), summary: text.slice(0, 800) }, demoMode: false }; }
    } catch (e) { console.warn('[llm] fallback to demo', e); }
  }
  return { data: ruleAdvice(inputs), demoMode: true };
}
