/** Keyword → emoji. First match in the app's name/description/tags wins. */
const KEYWORDS: [RegExp, string][] = [
  [/\b(?:budget|money|finance|expense|invoice|pay|bank|wallet|price)/i, "💰"],
  [/\b(?:stock|trade|invest|crypto|market|portfolio)/i, "📈"],
  [/\b(?:chart|dashboard|analytics|metric|stat|report|kpi)/i, "📊"],
  [/\b(?:todo|task|check|habit|tracker|kanban)/i, "✅"],
  [/\b(?:note|journal|diary|write|blog|doc|editor|markdown)/i, "📝"],
  [/\b(?:calendar|schedule|event|booking|planner|date)/i, "📅"],
  [/\b(?:time|clock|timer|pomodoro|focus)/i, "⏱️"],
  [/\b(?:chat|message|talk|bot|assistant|ai|gpt|claude)/i, "💬"],
  [/\b(?:mail|email|inbox|newsletter)/i, "✉️"],
  [/\b(?:music|song|audio|beat|playlist|sound|podcast)/i, "🎵"],
  [/\b(?:video|movie|film|stream|tv)/i, "🎬"],
  [/\b(?:photo|image|picture|camera|gallery|art)/i, "📷"],
  [/\b(?:draw|paint|design|color|palette|sketch)/i, "🎨"],
  [/\b(?:game|play|puzzle|quiz|arcade)/i, "🎮"],
  [/\b(?:recipe|food|cook|meal|kitchen|diet)/i, "🍳"],
  [/\b(?:coffee|cafe)/i, "☕"],
  [/\b(?:fit|workout|gym|run|health|exercise|sport)/i, "💪"],
  [/\b(?:sleep|dream|night|moon)/i, "🌙"],
  [/\b(?:weather|forecast|rain|climate)/i, "🌦️"],
  [/\b(?:map|travel|trip|route|location|geo)/i, "🗺️"],
  [/\b(?:plane|flight)/i, "✈️"],
  [/\b(?:car|drive|vehicle|parking)/i, "🚗"],
  [/\b(?:home|house|rent|real.?estate)/i, "🏠"],
  [/\b(?:shop|store|cart|ecommerce|buy|sell)/i, "🛍️"],
  [/\b(?:book|read|library|study|learn|course|school|edu)/i, "📚"],
  [/\b(?:code|dev|git|api|program|script|terminal)/i, "💻"],
  [/\b(?:bug|test|debug)/i, "🐞"],
  [/\b(?:security|password|lock|auth|vault)/i, "🔐"],
  [/\b(?:link|url|bookmark|launcher)/i, "🔗"],
  [/\b(?:search|find|explore)/i, "🔍"],
  [/\b(?:rocket|launch|deploy|ship)/i, "🚀"],
  [/\b(?:idea|brain|think|mind)/i, "💡"],
  [/\b(?:team|people|crm|contact|social|community)/i, "👥"],
  [/\b(?:job|work|career|resume|cv)/i, "💼"],
  [/\b(?:plant|garden|nature|eco|green)/i, "🌱"],
  [/\b(?:pet|dog|cat)/i, "🐾"],
  [/\b(?:gift|party|birthday)/i, "🎁"],
  [/\b(?:translate|language)/i, "🌐"],
  [/\b(?:weather|sun)/i, "☀️"],
  [/\b(?:star|favorite)/i, "⭐"],
  [/\b(?:file|storage|drive|upload|cloud)/i, "☁️"],
  [/\b(?:news|feed|rss)/i, "📰"],
  [/\b(?:heart|love|dating)/i, "❤️"],
  [/\b(?:medical|doctor|med|pill)/i, "💊"],
  [/\b(?:science|lab|chem)/i, "🧪"],
  [/\b(?:space|planet|astro)/i, "🪐"],
];

/** The app's name wins over its description/tags; within each, earlier keywords win. */
export function emojiFor(name: string, extra = ""): string | null {
  for (const text of [name, extra]) {
    // Prefer the keyword that appears earliest in the text ("Travel Planner" → travel).
    let best: { at: number; emoji: string } | null = null;
    for (const [re, emoji] of KEYWORDS) {
      const m = re.exec(text);
      if (m && (!best || m.index < best.at)) best = { at: m.index, emoji };
    }
    if (best) return best.emoji;
  }
  return null;
}

export function initialsFor(name: string): string {
  const words = name
    .replace(/https?:\/\//, "")
    .split(/[\s\-_.]+/)
    .filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).replace(/^./, (c) => c.toUpperCase());
  return (words[0][0] + words[1][0]).toUpperCase();
}
