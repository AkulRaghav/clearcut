// src/lib/ai/engine.ts
// Conversational AI Engine with follow-up understanding and memory

import { prisma } from "../prisma";

export interface AIResponse {
  message: string;
  intent: string;
  suggestions: string[];
}

interface Profile {
  name: string; completion: number; mockAvg: number; mocks: number; streak: number;
  weak: string[]; strong: string[]; subjects: { name: string; pct: number }[];
  scores: number[]; topics: string[];
}

interface ConversationState {
  activeTopic: string | null;      // current topic being discussed
  activeSubject: string | null;    // current subject area
  lastBotQuestion: string | null;  // what the bot last asked
  lastIntent: string | null;       // previous intent
  isFollowUp: boolean;             // is current message a follow-up?
  fullContext: string;             // merged conversation context
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN ENTRY
// ═══════════════════════════════════════════════════════════════════════════════

export async function processMessage(
  userId: string, message: string,
  history: { role: string; content: string }[]
): Promise<AIResponse> {
  const profile = await getProfile(userId);

  // STEP 1: Analyze conversation state
  const state = analyzeConversationState(message, history);

  // STEP 2: Build full context prompt
  const systemPrompt = buildSystem(profile, state, history);

  // STEP 3: Try LLM (Gemini → Groq → OpenAI)
  const msgs: Msg[] = [
    { role: "system", content: systemPrompt },
    ...history.slice(-10).map(m => ({ role: m.role as "user"|"assistant", content: m.content })),
    { role: "user", content: message },
  ];

  let response = await callGemini(msgs);
  if (!response) response = await callGroq(msgs);
  if (!response) response = await callOpenAI(msgs);

  // STEP 4: Intelligent fallback using FULL conversation context
  if (!response) {
    response = generateContextualFallback(message, state, profile, history);
  }

  // STEP 5: Repetition check
  const lastAssistant = history.filter(m => m.role === "assistant").slice(-2);
  if (lastAssistant.some(la => similarity(la.content, response!) > 0.7)) {
    response = rewriteToAvoidRepetition(response!, state, profile, message);
  }

  const suggestions = getSuggestions(state, profile);
  return { message: response, intent: state.lastIntent || "general", suggestions };
}

// ═══════════════════════════════════════════════════════════════════════════════
// CONVERSATION STATE ANALYSIS — The core fix for follow-up handling
// ═══════════════════════════════════════════════════════════════════════════════

function analyzeConversationState(
  message: string,
  history: { role: string; content: string }[]
): ConversationState {
  const msg = message.toLowerCase().trim();
  const lastBot = history.filter(h => h.role === "assistant").slice(-1)[0]?.content || "";
  const lastUser = history.filter(h => h.role === "user").slice(-1)[0]?.content || "";
  const lastBotLower = lastBot.toLowerCase();

  // Detect if this is a short follow-up (1-3 words, or a topic name)
  const isShort = msg.split(/\s+/).length <= 4;
  const isTopicName = /^(grammar|percentage|ratio|algebra|trigonometry|geometry|profit|loss|interest|time|work|speed|distance|coding|decoding|series|analogy|classification|blood\s*relation|direction|venn|syllogism|vocabulary|synonym|antonym|idiom|comprehension|error|spotting|sentence|improvement|polity|history|geography|economy|science|physics|chemistry|biology|current\s*affairs|computer|english|quant|reasoning|gk|ga|maths?)$/i.test(msg);

  // Detect if bot asked a question in its last message
  const botAskedQuestion = lastBot.includes("?") ||
    /which|what|would you|shall i|want me|tell me|could you|specific/i.test(lastBot);

  // Determine if this is a follow-up
  const isFollowUp = isShort && (botAskedQuestion || isTopicName) && history.length > 0;

  // Determine active topic from conversation
  let activeTopic: string | null = null;
  let activeSubject: string | null = null;

  // If it's a follow-up, the message IS the topic
  if (isFollowUp && isTopicName) {
    activeTopic = msg;
    activeSubject = detectSubjectFromTopic(msg);
  } else {
    // Extract topic from current message or recent history
    activeTopic = extractTopic(msg) || extractTopic(lastUser.toLowerCase()) || extractTopic(lastBotLower);
    activeSubject = detectSubjectFromTopic(msg) || detectSubjectFromTopic(lastUser);
  }

  // Detect intent considering conversation context
  let lastIntent: string;
  if (isFollowUp) {
    // For follow-ups, inherit intent from context
    if (lastBotLower.includes("explain") || lastBotLower.includes("concept") || lastBotLower.includes("topic")) {
      lastIntent = "concept";
    } else if (lastBotLower.includes("question") || lastBotLower.includes("quiz") || lastBotLower.includes("practice")) {
      lastIntent = "quiz";
    } else if (lastBotLower.includes("plan") || lastBotLower.includes("schedule")) {
      lastIntent = "schedule";
    } else if (lastBotLower.includes("focus") || lastBotLower.includes("subject") || lastBotLower.includes("area")) {
      lastIntent = "concept";
    } else {
      lastIntent = "concept"; // default for topic follow-ups
    }
  } else {
    lastIntent = detectIntent(msg);
  }

  // Build full context string
  const recentExchange = history.slice(-4).map(h => `${h.role}: ${h.content.slice(0, 150)}`).join("\n");
  const fullContext = `Recent conversation:\n${recentExchange}\n\nCurrent message: ${message}\nActive topic: ${activeTopic || "none"}\nIs follow-up: ${isFollowUp}`;

  return {
    activeTopic,
    activeSubject,
    lastBotQuestion: botAskedQuestion ? lastBot : null,
    lastIntent,
    isFollowUp,
    fullContext,
  };
}

function extractTopic(text: string): string | null {
  const topics = [
    "percentage", "profit", "loss", "interest", "ratio", "proportion", "average",
    "time and work", "time and distance", "speed", "algebra", "geometry", "trigonometry",
    "mensuration", "number system", "data interpretation", "mixture", "alligation",
    "coding", "decoding", "series", "analogy", "classification", "blood relation",
    "direction", "venn diagram", "syllogism", "seating arrangement",
    "grammar", "error spotting", "vocabulary", "synonym", "antonym", "idiom",
    "comprehension", "sentence improvement", "fill in the blank", "cloze",
    "polity", "history", "geography", "economy", "science", "physics", "chemistry",
    "biology", "current affairs", "computer",
  ];
  for (const t of topics) {
    if (text.includes(t)) return t;
  }
  return null;
}

function detectSubjectFromTopic(text: string): string | null {
  const t = text.toLowerCase();
  if (/percentage|profit|loss|interest|ratio|average|time|speed|algebra|geometry|trigonometry|mensuration|number|data|mixture|alligation|quant|math/i.test(t)) return "Quantitative Aptitude";
  if (/coding|decoding|series|analogy|classification|blood|direction|venn|syllogism|seating|reasoning|arrangement/i.test(t)) return "Reasoning";
  if (/grammar|error|vocabulary|synonym|antonym|idiom|comprehension|sentence|cloze|english|fill/i.test(t)) return "English";
  if (/polity|history|geography|economy|science|physics|chemistry|biology|current|computer|gk|ga|awareness/i.test(t)) return "General Awareness";
  return null;
}

function detectIntent(msg: string): string {
  if (/(\d+)\s*hour|schedule|timetable|daily\s*routine/i.test(msg)) return "schedule";
  if (/formula|shortcut|trick|rule.*grammar|grammar.*rule|vocabulary.*word|important.*fact|revision.*summary|list.*formula|top\s*\d+/i.test(msg)) return "notes";
  if (/study\s*plan|how\s*(to|should|can)\s*(study|prepare|start)|crack|clear/i.test(msg)) return "planning";
  if (/strategy|exam\s*strategy|time\s*allocation|attempt\s*order|approach/i.test(msg)) return "strategy";
  if (/how\s*(many|long|much)\s*(day|month|week|time)/i.test(msg)) return "timeline";
  if (/explain|what\s*is|concept|method|teach|how\s*does/i.test(msg)) return "concept";
  if (/mock|score|performance|accuracy|analysis|how\s*am\s*i/i.test(msg)) return "analysis";
  if (/motivat|discouraged|stressed|can\s*i\s*do|feeling/i.test(msg)) return "motivation";
  if (/what\s*(should|to)\s*(study|revise|do)\s*(next|today|now)|recommend|suggest|priority/i.test(msg)) return "recommendation";
  if (/quiz|question|test\s*me|practice|mcq|give.*question/i.test(msg)) return "quiz";
  if (/current\s*affair|news|event|recent|2024|2025/i.test(msg)) return "current_affairs";
  if (/pattern|marking|cut\s*off|syllabus|eligibility/i.test(msg)) return "exam_info";
  if (/^(hi|hello|hey|good|namaste|thanks|bye|ok)/i.test(msg)) return "greeting";
  return "general";
}

// ═══════════════════════════════════════════════════════════════════════════════
// CONTEXTUAL FALLBACK — Uses FULL conversation state, not just keywords
// ═══════════════════════════════════════════════════════════════════════════════

function generateContextualFallback(
  message: string, state: ConversationState, p: Profile,
  history: { role: string; content: string }[]
): string {
  const msg = message.toLowerCase().trim();

  // CRITICAL: If this is a follow-up to a bot question, handle it as a topic selection
  if (state.isFollowUp && state.activeTopic) {
    return generateTopicContent(state.activeTopic, state.activeSubject, p);
  }

  // If user gives a short reply that's a subject/topic name
  if (msg.split(/\s+/).length <= 3 && state.activeSubject) {
    return generateTopicContent(state.activeTopic || msg, state.activeSubject, p);
  }

  // Standard intent-based routing (but with context awareness)
  switch (state.lastIntent) {
    case "timeline": return timelineResponse(p);
    case "schedule": return scheduleResponse(p, msg);
    case "planning": return planningResponse(p, msg);
    case "notes": return notesResponse(msg);
    case "strategy": return strategyResponse(p, msg);
    case "current_affairs": return currentAffairsResponse();
    case "concept": return generateTopicContent(state.activeTopic || extractTopicFromMsg(msg), state.activeSubject, p);
    case "analysis": return analysisResponse(p);
    case "motivation": return motivationResponse(p);
    case "recommendation": return recommendResponse(p);
    case "quiz": return quizResponse(state.activeTopic || state.activeSubject, p);
    case "exam_info": return examInfoResponse(p);
    case "greeting": return greetResponse(p);
    default: return contextualGeneral(p, msg, history, state);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// TOPIC CONTENT GENERATION — The key fix for follow-up handling
// ═══════════════════════════════════════════════════════════════════════════════

function generateTopicContent(topic: string | null, subject: string | null, p: Profile): string {
  const t = (topic || "").toLowerCase();

  // English Grammar
  if (t.includes("grammar") || t.includes("error") || t.includes("spotting")) {
    return `**Error Spotting in SSC CGL** — typically 3-5 questions per paper.\n\nThe most tested grammar rules:\n\n**1. Subject-Verb Agreement**\n- "Each of the boys *has* (not have) done his work"\n- "Neither Ram nor Shyam *was* (not were) present"\n- Collective nouns take singular verb: "The team *is* ready"\n\n**2. Tense Errors**\n- "He *has been working* here since 2015" (not "is working")\n- "I *had finished* before he came" (past perfect for earlier action)\n\n**3. Articles**\n- "He is *an* honest man" (vowel sound, not vowel letter)\n- "*The* Ganga flows through India" (unique things)\n\n**4. Prepositions**\n- "Interested *in*" not "interested for"\n- "Consist *of*" not "consist in"\n- "Died *of* disease" but "died *from* injury"\n\n**5. Pronouns**\n- "Between you and *me*" (not I — object of preposition)\n- "Each student should bring *his* book" (not their)\n\n**Quick trick:** Read the sentence aloud. If it sounds wrong, check subject-verb first, then tense, then preposition.\n\nWant me to give you 5 practice error spotting questions?`;
  }

  if (t.includes("vocabulary") || t.includes("synonym") || t.includes("antonym")) {
    return `**Vocabulary for SSC CGL** — 4-6 questions on synonyms/antonyms per paper.\n\n**High-frequency words (appeared multiple times):**\n\n| Word | Meaning | Synonym | Antonym |\n|------|---------|---------|----------|\n| Arduous | Difficult | Strenuous | Easy |\n| Benevolent | Kind | Generous | Malevolent |\n| Candid | Honest | Frank | Deceptive |\n| Diligent | Hardworking | Industrious | Lazy |\n| Eloquent | Fluent | Articulate | Inarticulate |\n| Frugal | Thrifty | Economical | Extravagant |\n| Gregarious | Sociable | Outgoing | Reclusive |\n| Hostile | Unfriendly | Antagonistic | Friendly |\n\n**Strategy:** Learn 10 words daily with synonyms AND antonyms. SSC asks both.\n\n**Trick:** Many SSC vocab questions use Latin/Greek roots:\n- "Bene" = good (benevolent, benefit)\n- "Mal" = bad (malevolent, malice)\n- "Phil" = love (philosophy, philanthropy)\n\nShall I give you a vocabulary quiz or explain idioms & phrases?`;
  }

  if (t.includes("idiom") || t.includes("phrase")) {
    return `**Idioms & Phrases for SSC CGL** — 2-3 questions per paper.\n\n**Most repeated idioms:**\n\n1. **Break the ice** — Start a conversation in an awkward situation\n2. **Burn the midnight oil** — Study/work late at night\n3. **A piece of cake** — Something very easy\n4. **Hit the nail on the head** — Say exactly the right thing\n5. **Once in a blue moon** — Very rarely\n6. **Cry over spilt milk** — Regret something that can't be changed\n7. **Beat around the bush** — Avoid the main topic\n8. **Bite the bullet** — Face a difficult situation bravely\n9. **Cost an arm and a leg** — Very expensive\n10. **Let the cat out of the bag** — Reveal a secret\n\n**SSC pattern:** They give a sentence with the idiom and ask its meaning. Sometimes they ask you to identify the correct idiom for a given meaning.\n\nWant more idioms or shall I test you with questions?`;
  }

  if (t.includes("comprehension") || t.includes("cloze") || t.includes("reading")) {
    return `**Reading Comprehension in SSC CGL** — 5 questions from one passage.\n\n**Strategy:**\n1. Read questions FIRST (30 seconds) — know what to look for\n2. Skim the passage quickly (1 minute)\n3. Answer factual questions directly from the text\n4. For inference questions, look for clues in surrounding sentences\n5. For vocabulary-in-context, replace the word and check if meaning holds\n\n**Time management:** Don't spend more than 5-6 minutes on RC. If a question is confusing, mark it and move on.\n\n**Common traps:**\n- Options that are true but not mentioned in the passage\n- Options that use exact words from passage but change meaning\n- "All of the above" — verify each option independently\n\nWant me to explain cloze test strategy or sentence improvement rules?`;
  }

  // Quantitative Aptitude topics
  if (t.includes("percentage") || t.includes("percent")) {
    return `**Percentage — SSC CGL Approach**\n\n**Core formula:** Percentage = (Part/Whole) × 100\n\n**3 exam shortcuts:**\n\n1. **x% of y = y% of x**\n   25% of 80 = 80% of 25 = 20 (pick the easier calculation)\n\n2. **Successive change:** Net = a + b + (ab/100)\n   Price up 20% then down 10%: 20 + (-10) + (20×-10)/100 = **8% increase**\n\n3. **Reduction formula:** If price increases by R%,\n   Consumption must decrease by R/(100+R) × 100% to keep spending same\n   → 25% increase → reduce by 25/125 × 100 = **20%**\n\n**Fraction shortcuts (memorize):**\n1/2=50% | 1/3=33.3% | 1/4=25% | 1/5=20% | 1/6=16.67% | 1/8=12.5% | 1/9=11.1%\n\n**Example (SSC 2023):**\nIf 40% of a number is 200, find 75% of that number.\n→ Number = 200/0.4 = 500. Answer: 75% of 500 = **375**\n\nWant practice questions on percentage or should I explain profit & loss next?`;
  }

  if (t.includes("ratio") || t.includes("proportion")) {
    return `**Ratio & Proportion — SSC CGL**\n\n**Key concepts:**\n\n1. **Combining ratios:** If A:B = 3:4 and B:C = 5:6\n   Make B common: A:B = 15:20, B:C = 20:24\n   → A:B:C = **15:20:24**\n\n2. **Dividing in ratio:** Divide ₹3600 in ratio 2:3:4\n   Sum = 9. Each part: 3600/9 = 400\n   → ₹800, ₹1200, ₹1600\n\n3. **Age problems:** If ratio of ages is 4:3 and difference is 8 years\n   Each unit = 8/(4-3) = 8. Ages: 32 and 24\n\n4. **Income/Expenditure:** If income ratio is 5:4 and savings are equal\n   Let incomes = 5x, 4x. Expenditures = 5x-S, 4x-S\n\n**Trick:** In ratio problems, always assign variables to the ratio units, not the actual values.\n\nShall I give you practice problems or explain mixture & alligation?`;
  }

  if (t.includes("profit") || t.includes("loss") || t.includes("discount")) {
    return `**Profit, Loss & Discount — SSC CGL**\n\n**Formulas:**\n- Profit% = (Profit/CP) × 100\n- SP = CP × (100 + P%)/100\n- If SP > CP → Profit. If SP < CP → Loss.\n\n**Discount problems:**\n- Discount is always on Marked Price (MP)\n- SP = MP × (100 - D%)/100\n- If MP is 40% above CP and discount is 20%:\n  Let CP=100, MP=140, SP=140×0.8=112 → **12% profit**\n\n**Successive discounts:** 20% and 10% ≠ 30%\n- Net = 100 → 80 → 72. Effective discount = **28%**\n- Formula: a + b - ab/100 = 20+10-2 = 28%\n\n**False weight trick:**\n- Gain% = (Error/True weight - Error) × 100\n- Uses 900g instead of 1000g: Gain = 100/900 × 100 = **11.1%**\n\nWant questions on this or should we move to Simple/Compound Interest?`;
  }

  if (t.includes("time") && (t.includes("work") || t.includes("pipe"))) {
    return `**Time & Work — LCM Method (fastest for SSC)**\n\n**Why LCM method?** Avoids fractions completely.\n\n**Example:** A does work in 12 days, B in 18 days. Together?\n- Total work = LCM(12,18) = 36 units\n- A's speed = 36/12 = 3 units/day\n- B's speed = 36/18 = 2 units/day\n- Together = 5 units/day → Time = 36/5 = **7.2 days**\n\n**Pipes & Cisterns:** Same concept!\n- Filling pipe = positive work\n- Emptying pipe = negative work\n- Pipe fills in 6h, leak empties in 8h:\n  LCM=24. Fill rate=4, Leak rate=-3. Net=1. Time=**24 hours**\n\n**Efficiency problems:**\n- "A is twice as efficient as B" → A:B efficiency = 2:1\n- If B takes 20 days, A takes 10 days\n\n**SSC pattern:** Usually involves someone leaving midway or alternate day work.\n\nWant practice questions or should I explain Time & Distance?`;
  }

  if (t.includes("time") && t.includes("distance") || t.includes("speed") || t.includes("train")) {
    return `**Time, Speed & Distance — SSC CGL**\n\n**Core:** Speed = Distance/Time\n\n**Unit conversion:** km/h to m/s → multiply by 5/18\n\n**Train problems:**\n- Train crossing pole: Time = Length of train / Speed\n- Train crossing platform: Time = (Train + Platform) / Speed\n- Two trains same direction: Relative speed = S1 - S2\n- Two trains opposite: Relative speed = S1 + S2\n\n**Average speed (two trips):**\n- Same distance at speeds a and b: Average = 2ab/(a+b)\n- NOT (a+b)/2!\n\n**Example:** 60 km at 30 km/h, return at 20 km/h\n- Average = 2×30×20/(30+20) = 1200/50 = **24 km/h**\n\n**Boats & Streams:**\n- Downstream speed = Boat + Stream\n- Upstream speed = Boat - Stream\n- Boat speed = (Down + Up)/2\n- Stream speed = (Down - Up)/2\n\nWant problems on trains or boats?`;
  }

  // Reasoning topics
  if (t.includes("coding") || t.includes("decoding")) {
    return `**Coding-Decoding — SSC CGL** (2-3 questions per paper)\n\n**Common patterns:**\n\n**1. Letter shift (+1, +2, -1, etc.)**\nCOMPUTER → DPNQVUFS (each letter +1)\nTrick: Check first and last letter to identify the shift.\n\n**2. Reverse + shift**\nWORD → ESPY (reverse=DROW, then +1 each)\n\n**3. Position-based coding**\nA=1, B=2... Z=26. FACE = 6+1+3+5 = 15\n\n**4. Symbol/number substitution**\nIf ROSE=6821, CHAIR=73456 → each letter has a fixed number\nR=6, O=8, S=2, E=1, C=7, H=3, A=4, I=5\n\n**Strategy:**\n1. Compare coded word with original letter by letter\n2. Find the pattern in first 2-3 letters\n3. Verify with remaining letters\n4. Apply same pattern to the question word\n\n**Time tip:** Don't spend more than 45 seconds per coding question. If pattern isn't clear in 30 seconds, skip and return.\n\nWant practice questions or should I explain series patterns?`;
  }

  if (t.includes("series") || t.includes("sequence")) {
    return `**Number & Letter Series — SSC CGL**\n\n**Common number patterns:**\n\n1. **Squares:** 1, 4, 9, 16, 25, 36... (n²)\n2. **Cubes:** 1, 8, 27, 64, 125... (n³)\n3. **n(n+1):** 2, 6, 12, 20, 30, 42...\n4. **Differences increasing:** 2, 5, 10, 17, 26... (diff: 3,5,7,9)\n5. **Multiply + add:** 2, 5, 11, 23, 47... (×2+1)\n6. **Alternating:** Two series interleaved\n\n**Letter series:**\n- AZ, BY, CX, DW → First +1, Second -1\n- ACE, BDF, CEG → Each set +1, gap of 2\n\n**Strategy:**\n1. Calculate differences between consecutive terms\n2. If differences are constant → arithmetic\n3. If differences are increasing → check if they form a pattern\n4. If ratios are constant → geometric\n5. If nothing works → check alternate terms separately\n\nWant me to generate series practice questions?`;
  }

  if (t.includes("blood") || t.includes("relation")) {
    return `**Blood Relations — SSC CGL**\n\n**Key relationships to remember:**\n- Father's/Mother's son = Brother\n- Father's/Mother's daughter = Sister\n- Father's father = Grandfather\n- Father's brother = Uncle\n- Father's sister = Aunt\n- Brother's/Sister's son = Nephew\n- Brother's/Sister's daughter = Niece\n\n**Solving technique:**\n1. Start from the person mentioned first\n2. Draw a family tree (↑ for parent, ↓ for child, — for siblings)\n3. Use + for male, - for female\n4. "Only son/daughter" = no siblings of that gender\n\n**Example:**\n"Pointing to a photo, Ram said 'She is my grandfather's only son's daughter'"\n→ Grandfather's only son = Ram's father\n→ Father's daughter = Ram's sister\n→ Answer: **Sister**\n\n**Coded relations:** Replace words with symbols, then decode step by step.\n\nWant practice questions on blood relations?`;
  }

  // General Awareness
  if (t.includes("polity") || t.includes("constitution")) {
    return `**Indian Polity for SSC CGL** — 5-7 questions per paper\n\n**Must-know articles:**\n- Art 14: Right to Equality\n- Art 19: Freedom of Speech\n- Art 21: Right to Life\n- Art 32: Constitutional Remedies (Ambedkar called it "heart and soul")\n- Art 356: President's Rule\n- Art 370: Special status of J&K (abrogated 2019)\n\n**Parliament:**\n- Lok Sabha: 545 members, 5-year term, money bills originate here\n- Rajya Sabha: 245 members, 6-year term (1/3 retire every 2 years)\n- Joint session: Art 108, presided by Lok Sabha Speaker\n\n**Important amendments:**\n- 42nd: "Mini Constitution" (added Socialist, Secular, Integrity)\n- 44th: Reversed most of 42nd\n- 73rd & 74th: Panchayati Raj & Municipalities\n- 101st: GST\n\n**Tip:** Focus on Fundamental Rights, DPSP, and Parliament procedures — these are asked most.\n\nWant me to cover Economy, History, or Geography next?`;
  }

  // Default: provide content based on subject
  if (subject) {
    return `Let me help you with **${subject}**.\n\nThe key topics in ${subject} for SSC CGL are:\n${getSubjectTopics(subject)}\n\nWhich specific topic would you like me to explain in detail? I can cover concepts, shortcuts, and give you practice questions.`;
  }

  // Absolute fallback — still contextual
  return `I'd like to help with that. Could you tell me which specific topic you're interested in?\n\nFor example:\n- "Explain percentage shortcuts"\n- "Grammar rules for error spotting"\n- "Time and work LCM method"\n- "Blood relations tricks"\n\nOr if you want something else — a study plan, mock analysis, or practice questions — just let me know.`;
}

function getSubjectTopics(subject: string): string {
  const map: Record<string, string> = {
    "Quantitative Aptitude": "- Percentage, Profit & Loss, SI/CI (5-6 Qs)\n- Ratio, Average, Mixture (3-4 Qs)\n- Time & Work, Speed & Distance (3-4 Qs)\n- Geometry & Mensuration (4-5 Qs)\n- Trigonometry (3-4 Qs)\n- Algebra (2-3 Qs)\n- Data Interpretation (2-3 Qs)",
    "Reasoning": "- Coding-Decoding (2-3 Qs)\n- Series (2-3 Qs)\n- Analogy & Classification (3-4 Qs)\n- Blood Relations (1-2 Qs)\n- Direction & Distance (1-2 Qs)\n- Syllogism (1-2 Qs)\n- Mirror/Water Image (1-2 Qs)",
    "English": "- Vocabulary: Synonyms/Antonyms (4-5 Qs)\n- Idioms & Phrases (2-3 Qs)\n- Error Spotting (3-4 Qs)\n- Sentence Improvement (2-3 Qs)\n- Cloze Test (5 Qs)\n- Reading Comprehension (5 Qs)",
    "General Awareness": "- Indian History (3-4 Qs)\n- Geography (3-4 Qs)\n- Polity & Constitution (4-5 Qs)\n- Economy (2-3 Qs)\n- General Science (5-6 Qs)\n- Current Affairs (3-4 Qs)",
  };
  return map[subject] || "Various topics covered in the SSC CGL syllabus.";
}

function extractTopicFromMsg(msg: string): string | null {
  return extractTopic(msg.toLowerCase());
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESPONSE GENERATORS (non-topic)
// ═══════════════════════════════════════════════════════════════════════════════

function timelineResponse(p: Profile): string {
  const remaining = 100 - p.completion;
  if (p.completion < 20) {
    return `With ${p.completion}% done, you're early in your preparation. Realistically, if you study 6-8 hours daily with consistency:\n\n- **Syllabus completion:** 2-3 months\n- **Mock practice + PYQs:** 1.5-2 months\n- **Revision + full mocks:** 1 month\n- **Total:** About 5-6 months of serious work\n\nThe biggest factor isn't hours — it's showing up every day. Students who do 4 focused hours daily for 6 months beat those who do 12 hours for 2 months then burn out.\n\nWant me to create a phase-wise roadmap or a daily schedule?`;
  }
  if (p.completion < 60) {
    return `You're at ${p.completion}% — solid foundation building. From here:\n\n- **Finish syllabus:** ~${Math.ceil(remaining / 2.5)} more days at good pace\n- **Mock + PYQ intensive:** 5-6 weeks\n- **Final revision:** 2-3 weeks\n- **Realistic estimate:** 3-4 months to exam-ready\n\n${p.mockAvg > 0 ? `Your ${p.mockAvg}% mock average suggests ${p.mockAvg < 50 ? "concepts need strengthening before speed work" : "you're building well — keep pushing accuracy higher"}.` : "Start taking mocks soon to benchmark yourself."}\n\nShall I break this into a week-by-week plan?`;
  }
  return `At ${p.completion}% completion${p.mockAvg > 0 ? ` and ${p.mockAvg}% mock average` : ""}, you're in the final stretch. Estimate: 6-10 weeks of focused revision + daily mocks.\n\nFocus now should be: speed optimization, negative mark reduction, and revision of weak areas${p.weak.length > 0 ? ` (especially ${p.weak[0]})` : ""}.\n\nWant a final-phase daily schedule?`;
}

function scheduleResponse(p: Profile, msg: string): string {
  const hours = parseInt(msg.match(/(\d+)/)?.[1] || "8");
  const w1 = p.weak[0] || "Quantitative Aptitude";
  const w2 = p.weak[1] || "General Awareness";
  let r = `**Your ${hours}-Hour Daily Schedule**\n*(Prioritizing ${w1})*\n\n`;
  if (hours >= 8) {
    r += `| Time | Activity |\n|------|----------|\n| 6:00 AM | Wake + formula revision (15 min) |\n| 6:30 AM | **${w1}** — Problem solving |\n| 8:00 AM | 🍳 Breakfast |\n| 8:30 AM | **Reasoning** — Concepts + timed practice |\n| 10:00 AM | Break (15 min) |\n| 10:15 AM | **English** — Grammar + Vocabulary |\n| 11:45 AM | **${w2}** — Revision |\n| 1:00 PM | 🍽️ Lunch + rest (1 hour) |\n| 2:00 PM | **PYQ solving** — All subjects mixed |\n| 3:30 PM | ☕ Break |\n| 3:45 PM | **Mock Test** (sectional/full) |\n| 5:15 PM | **Mock Analysis** — Note every mistake |\n| 6:00 PM | Free time / exercise |\n| 7:00 PM | 🍽️ Dinner |\n| 8:00 PM | **Weak topic deep dive** |\n| 9:30 PM | Quick revision + plan tomorrow |\n| 10:00 PM | 😴 Sleep |\n\n`;
  } else {
    r += `| Block | Duration | Focus |\n|-------|----------|-------|\n| 1 | 90 min | ${w1} (hardest subject when fresh) |\n| Break | 15 min | |\n| 2 | 75 min | Reasoning + English |\n| Break | 15 min | |\n| 3 | 60 min | GK + Revision |\n| 4 | ${Math.max(30, (hours - 4) * 60)} min | Mock/PYQ practice |\n\n`;
  }
  r += `**Why this works:** ${w1} gets morning hours (brain is sharpest). Mocks in afternoon simulate real exam timing. Analysis after mock is where actual learning happens.\n\nWant me to adjust anything — more breaks, different subject order, or a weekend variation?`;
  return r;
}

function planningResponse(p: Profile, msg: string): string {
  if (msg.toLowerCase().includes("crack") || msg.toLowerCase().includes("clear")) {
    let r = p.completion < 30
      ? `You're at ${p.completion}% — the foundation phase. Here's what works:\n\n**Month 1-2:** Complete syllabus systematically. ${p.weak[0] || "Quant"} first (it's your weakest), then Reasoning, English, GK. Don't jump between subjects randomly.\n\n**Month 3-4:** Sectional mocks daily. Analyze every mistake. PYQs from last 5 years.\n\n**Month 5-6:** Full mocks every other day. Revision only. Speed building.\n\n`
      : `At ${p.completion}% done${p.mockAvg > 0 ? ` with ${p.mockAvg}% mock average` : ""}, you're past the basics. Focus now:\n\n1. **Complete remaining syllabus** — especially ${p.weak[0] || "weak areas"}\n2. **2-3 mocks per week** — analyze every wrong answer\n3. **PYQs daily** — 30 questions minimum\n4. **Weekly revision** of completed topics\n\n`;
    r += `The students who clear aren't the ones who studied most hours — they're the ones who studied consistently and analyzed their mistakes.\n\nWant a detailed daily schedule or a week-by-week breakdown?`;
    return r;
  }
  return `What kind of plan would help you most right now?\n\n- A daily timetable (tell me how many hours you have)\n- A week-by-week roadmap\n- A subject-wise priority list\n- A mock test strategy\n\nJust let me know and I'll create something specific for your situation (${p.completion}% done, ${p.weak.length > 0 ? `weak in ${p.weak[0]}` : "building across subjects"}).`;
}

function analysisResponse(p: Profile): string {
  if (p.mocks === 0) return `You haven't taken any mocks yet. Take one Easy full-length mock today — don't prepare specially, just take it cold. That first score becomes your baseline.\n\nAfter that, come back and I'll give you a detailed breakdown with specific improvement strategies.`;
  let r = `**Your Performance:** ${p.mockAvg}% average (≈${Math.round(p.mockAvg * 2)}/200) across ${p.mocks} tests.\n\n`;
  if (p.scores.length >= 2) {
    const trend = p.scores[0] - p.scores[p.scores.length - 1];
    r += trend > 3 ? `📈 Improving (+${trend}%). Keep doing what you're doing.\n\n` : trend < -3 ? `📉 Recent dip (${trend}%). Likely rushing or attempting uncertain questions.\n\n` : `Stable. To break through, target specific weak topics.\n\n`;
  }
  if (p.weak.length > 0) r += `**Biggest opportunity:** ${p.weak[0]} — improving this alone could add 15+ marks.\n\n`;
  r += p.mockAvg < 50 ? `**Action:** Pause full mocks. Do sectional tests. Build accuracy first.` : p.mockAvg < 70 ? `**Action:** 2 mocks/week + 30 min analysis each. Target weak subjects daily.` : `**Action:** Hard mocks only. Focus on speed + eliminating negatives.`;
  return r;
}

function motivationResponse(p: Profile): string {
  let r = "";
  if (p.streak > 0) r += `${p.streak} days straight. That's discipline, not luck.\n\n`;
  if (p.completion > 0) r += `${p.completion}% done — more than most aspirants who are still "planning to start."\n\n`;
  r += `SSC CGL isn't an IQ test. It's a consistency test. Show up daily, do the work, analyze mistakes. That's the entire formula.\n\n`;
  r += `**Do this right now:** ${p.weak.length > 0 ? `5 questions from ${p.weak[0]}. Just 5.` : "One 25-question sectional mock."} Small action beats big planning.`;
  return r;
}

function recommendResponse(p: Profile): string {
  const sorted = [...p.subjects].sort((a, b) => a.pct - b.pct);
  let r = `**Your priority order right now:**\n\n`;
  sorted.slice(0, 3).forEach((s, i) => { r += `${i + 1}. **${s.name}** — ${s.pct}% done\n`; });
  r += `\nSpend the next 2-3 days on **${sorted[0].name}**. Complete 3-5 topics, then test with a sectional mock.\n\n`;
  r += `Want me to explain a specific topic from ${sorted[0].name}, or create a focused schedule?`;
  return r;
}

function quizResponse(topic: string | null, p: Profile): string {
  if (topic?.includes("english") || topic?.includes("grammar")) {
    return `**English Quiz — Error Spotting**\n\n**Q1.** Each of the students (A)/ have submitted (B)/ their assignments (C)/ on time. (D) No error\n\n**Q2.** He is (A)/ one of the best player (B)/ that has ever played (C)/ for India. (D) No error\n\n**Q3.** The news (A)/ are not true (B)/ as reported (C)/ in the paper. (D) No error\n\n**Q4.** Neither the teacher (A)/ nor the students (B)/ was present (C)/ in the class. (D) No error\n\n**Q5.** He has been (A)/ working here (B)/ since five years (C)/ without any break. (D) No error\n\n---\n**Answers:** 1-B (has submitted) | 2-B (best players) | 3-B (is not true) | 4-C (were present) | 5-C (for five years)\n\nWant more grammar questions or a different topic?`;
  }
  return `**Quick Quiz — Mixed**\n\n**Q1.** 40% of 350 = ?\nA) 120  B) 140  C) 160  D) 180\n\n**Q2.** If A:B = 2:3 and B:C = 4:5, find A:C\nA) 8:15  B) 6:15  C) 8:12  D) 2:5\n\n**Q3.** Find next: 2, 6, 12, 20, 30, ?\nA) 40  B) 42  C) 44  D) 46\n\n**Q4.** Antonym of VERBOSE:\nA) Wordy  B) Concise  C) Lengthy  D) Elaborate\n\n**Q5.** First woman President of India?\nA) Indira Gandhi  B) Pratibha Patil  C) Droupadi Murmu  D) Sarojini Naidu\n\n---\n**Answers:** 1-B | 2-A (A:B:C=8:12:15, A:C=8:15) | 3-B (n(n+1), 6×7=42) | 4-B | 5-B (Droupadi Murmu is latest, Pratibha Patil was first)\n\nWant questions on a specific topic?`;
}

function examInfoResponse(p: Profile): string {
  let r = `**SSC CGL Tier I:** 100 Qs | 200 marks | 60 min | −0.50/wrong\n\n| Subject | Qs | Marks |\n|---------|----|----||\n| Reasoning | 25 | 50 |\n| GK | 25 | 50 |\n| Quant | 25 | 50 |\n| English | 25 | 50 |\n\n`;
  if (p.mockAvg > 0) { r += `Your average: ~${Math.round(p.mockAvg * 2)}/200. Cut-off: ~145-155. ${Math.round(p.mockAvg * 2) >= 150 ? "You're competitive!" : `Gap: ~${150 - Math.round(p.mockAvg * 2)} marks.`}\n\n`; }
  r += `Anything specific — cut-off details, time management, or negative marking strategy?`;
  return r;
}

function greetResponse(p: Profile): string {
  const h = new Date().getHours();
  const t = h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
  let r = `Good ${t}! `;
  if (p.streak > 0) r += `Day ${p.streak} 🔥 `;
  if (p.weak.length > 0) r += `\n\nSuggestion for today: spend 30 min on ${p.weak[0]}.\n\n`;
  else r += `\n\n`;
  r += `What would you like to work on?`;
  return r;
}

function contextualGeneral(p: Profile, msg: string, history: { role: string; content: string }[], state: ConversationState): string {
  // Use conversation history to give relevant response
  if (state.activeTopic) return generateTopicContent(state.activeTopic, state.activeSubject, p);
  if (state.activeSubject) return generateTopicContent(null, state.activeSubject, p);

  const recent = history.slice(-3).map(h => h.content.toLowerCase()).join(" ");
  if (recent.includes("quant") || recent.includes("math")) return `Since we're on Quant — which topic? Percentage, Ratio, Time & Work, Geometry, or something else?`;
  if (recent.includes("english")) return `For English — would you like Grammar rules, Vocabulary, Idioms, or Comprehension strategy?`;
  if (recent.includes("reasoning")) return `In Reasoning — Coding-Decoding, Series, Blood Relations, or Direction problems?`;

  return `What would you like help with? I can explain concepts, create schedules, analyze your performance, or give practice questions. Just tell me the topic or ask your question.`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// REPETITION DETECTION & REWRITING
// ═══════════════════════════════════════════════════════════════════════════════

function similarity(a: string, b: string): number {
  const wordsA = a.toLowerCase().split(/\s+/).slice(0, 50);
  const wordsB = new Set(b.toLowerCase().split(/\s+/).slice(0, 50));
  const intersection = wordsA.filter(w => wordsB.has(w)).length;
  const union = new Set(wordsA.concat(b.toLowerCase().split(/\s+/).slice(0, 50))).size;
  return union > 0 ? intersection / union : 0;
}

function rewriteToAvoidRepetition(response: string, state: ConversationState, p: Profile, msg: string): string {
  // If response is too similar to previous, generate alternative
  if (state.activeTopic) {
    return `Continuing on **${state.activeTopic}** — let me give you a different angle.\n\n` +
      `Here's a quick practice approach: try solving 5 questions on this topic from the Mock Papers section, then come back and tell me which ones you found tricky. I'll explain those specific patterns.\n\n` +
      `Or if you'd like me to cover a different subtopic, just say the word.`;
  }
  return `Let me try a different approach. What specifically would be most helpful right now — a concept explanation, practice questions, or a study strategy? The more specific your question, the better I can help.`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SUGGESTIONS
// ═══════════════════════════════════════════════════════════════════════════════

function getSuggestions(state: ConversationState, p: Profile): string[] {
  if (state.activeTopic) {
    return [`Practice questions on ${state.activeTopic}`, `Shortcuts for ${state.activeTopic}`, "Move to next topic"];
  }
  if (state.activeSubject) {
    return [`Key topics in ${state.activeSubject}`, `${state.activeSubject} quiz`, "Create a study plan"];
  }
  if (state.lastIntent === "schedule") return ["Adjust the schedule", "Weekend plan", "Add more breaks"];
  if (state.lastIntent === "analysis") return ["How to improve?", "Create improvement plan", "Practice weak areas"];
  return [p.weak.length > 0 ? `Help with ${p.weak[0]}` : "Create study plan", "Quick quiz", "Analyze my progress"];
}

// ═══════════════════════════════════════════════════════════════════════════════
// LLM PROVIDERS
// ═══════════════════════════════════════════════════════════════════════════════

type Msg = { role: "system" | "user" | "assistant"; content: string };

async function callGemini(msgs: Msg[]): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  try {
    const { GoogleGenerativeAI } = await import("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    // Build parts: system instruction + conversation
    const sys = msgs.find(m => m.role === "system")?.content || "";
    const chatMsgs = msgs.filter(m => m.role !== "system");

    // Gemini requires alternating user/model messages starting with user
    // Filter and fix the history
    const history: { role: "user" | "model"; parts: { text: string }[] }[] = [];
    for (const m of chatMsgs.slice(0, -1)) {
      const role = m.role === "assistant" ? "model" : "user";
      // Avoid consecutive same-role messages
      if (history.length > 0 && history[history.length - 1].role === role) {
        history[history.length - 1].parts[0].text += "\n" + m.content;
      } else {
        history.push({ role, parts: [{ text: m.content }] });
      }
    }

    // Ensure history starts with "user" if not empty
    if (history.length > 0 && history[0].role !== "user") {
      history.unshift({ role: "user", parts: [{ text: "Hello" }] });
    }

    const chat = model.startChat({
      history: history.length > 0 ? history : undefined,
      systemInstruction: sys,
    });

    const lastMsg = chatMsgs[chatMsgs.length - 1]?.content || "";
    const result = await chat.sendMessage(lastMsg);
    return result.response.text() || null;
  } catch (e) {
    console.error("Gemini error:", e);
    return null;
  }
}

async function callGroq(msgs: Msg[]): Promise<string | null> {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;
  try {
    const Groq = (await import("groq-sdk")).default;
    const groq = new Groq({ apiKey: key });
    const r = await groq.chat.completions.create({ model: "llama-3.1-8b-instant", messages: msgs, max_tokens: 2000, temperature: 0.75 });
    return r.choices[0]?.message?.content || null;
  } catch (e) { console.error("Groq:", e); return null; }
}

async function callOpenAI(msgs: Msg[]): Promise<string | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key || !key.startsWith("sk-")) return null;
  try {
    const OpenAI = (await import("openai")).default;
    const o = new OpenAI({ apiKey: key });
    const r = await o.chat.completions.create({ model: "gpt-4o-mini", messages: msgs, max_tokens: 2000, temperature: 0.75 });
    return r.choices[0]?.message?.content || null;
  } catch (e) { console.error("OpenAI:", e); return null; }
}

// ═══════════════════════════════════════════════════════════════════════════════
// PROFILE
// ═══════════════════════════════════════════════════════════════════════════════

async function getProfile(userId: string): Promise<Profile> {
  const [user, progress, allTopics, mocks, attempts, streaks] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.topicProgress.findMany({ where: { userId, completed: true }, include: { topic: { include: { subject: true } } } }),
    prisma.topic.findMany({ include: { subject: true } }),
    prisma.mockTest.findMany({ where: { userId }, orderBy: { testDate: "desc" }, take: 15 }),
    prisma.mockAttempt.findMany({ where: { userId, status: "COMPLETED" }, take: 10 }),
    prisma.studyStreak.findMany({ where: { userId }, orderBy: { date: "desc" }, take: 14 }),
  ]);
  const sMap: Record<string, { done: number; total: number }> = {};
  allTopics.forEach(t => { const s = t.subject.name; if (!sMap[s]) sMap[s] = { done: 0, total: 0 }; sMap[s].total++; });
  progress.forEach(p => { const s = p.topic.subject.name; if (sMap[s]) sMap[s].done++; });
  const subjects = Object.entries(sMap).map(([name, d]) => ({ name, pct: d.total > 0 ? Math.round((d.done / d.total) * 100) : 0 }));
  const weak = subjects.filter(s => s.pct < 40).map(s => s.name);
  const strong = subjects.filter(s => s.pct >= 70).map(s => s.name);
  const completion = allTopics.length > 0 ? Math.round((progress.length / allTopics.length) * 100) : 0;
  const mockAvg = mocks.length > 0 ? Math.round(mocks.reduce((a, t) => a + (t.score / t.totalMarks) * 100, 0) / mocks.length) : 0;
  let streak = 0;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  for (let i = 0; i < streaks.length; i++) { const d = new Date(streaks[i].date); d.setHours(0, 0, 0, 0); const exp = new Date(today); exp.setDate(exp.getDate() - i); if (d.getTime() === exp.getTime()) streak++; else break; }
  return { name: user?.name || "Student", completion, mockAvg, mocks: mocks.length + attempts.length, streak, weak, strong, subjects, scores: mocks.slice(0, 5).map(t => Math.round((t.score / t.totalMarks) * 100)), topics: progress.slice(-5).map(p => p.topic.name) };
}

// ═══════════════════════════════════════════════════════════════════════════════
// SYSTEM PROMPT (for LLM providers)
// ═══════════════════════════════════════════════════════════════════════════════

function buildSystem(p: Profile, state: ConversationState, history: { role: string; content: string }[]): string {
  return `You are ClearCut AI, an expert SSC CGL mentor talking to ${p.name}. Be natural, conversational, and intelligent.

RULES:
- NEVER say "I can help you with SSC CGL preparation" or similar generic filler
- NEVER repeat previous responses
- If user gives a short reply (like "Grammar" or "Percentage"), treat it as a follow-up to your previous question and provide detailed content on that topic
- Follow user instructions EXACTLY (if they ask for 10-hour plan, give exact timetable)
- Use their data naturally in responses
- Vary response style

CONVERSATION STATE:
- Active topic: ${state.activeTopic || "none"}
- Active subject: ${state.activeSubject || "none"}
- Is follow-up: ${state.isFollowUp}
- Previous intent: ${state.lastIntent}

STUDENT:
- Completion: ${p.completion}% | Mock avg: ${p.mockAvg}% | Streak: ${p.streak} days
- Weak: ${p.weak.join(", ") || "none"} | Strong: ${p.strong.join(", ") || "building"}
- Subjects: ${p.subjects.map(s => `${s.name}(${s.pct}%)`).join(", ")}

RECENT CHAT:
${history.slice(-4).map(h => `${h.role}: ${h.content.slice(0, 100)}`).join("\n")}`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// NOTES / EDUCATIONAL CONTENT GENERATION
// ═══════════════════════════════════════════════════════════════════════════════

function notesResponse(msg: string): string {
  const m = msg.toLowerCase();

  if (m.includes("formula") && (m.includes("percent") || m.includes("all"))) {
    return `## 📐 Important Formulas for SSC CGL\n\n**Percentage:**\n- Percentage = (Value/Total) × 100\n- x% of y = y% of x\n- Successive change: Net = a + b + ab/100\n- If price ↑ R%, consumption ↓ by R/(100+R) × 100%\n- Population after n years: P(1 + R/100)ⁿ\n\n**Profit & Loss:**\n- Profit% = (Profit/CP) × 100\n- SP = CP × (100+P%)/100\n- Discount% = (Discount/MP) × 100\n- SP = MP × (100-D%)/100\n- False weight gain% = Error/(True-Error) × 100\n\n**Simple Interest:**\n- SI = PRT/100\n- Amount = P + SI = P(1 + RT/100)\n\n**Compound Interest:**\n- A = P(1 + R/100)ⁿ\n- CI = A - P\n- Diff between CI and SI for 2 years = P(R/100)²\n\n**Time & Work:**\n- If A does in 'a' days → 1 day work = 1/a\n- A+B together = ab/(a+b) days\n- LCM method: Total work = LCM of days\n\n**Time & Distance:**\n- Speed = Distance/Time\n- km/h to m/s: × 5/18\n- Average speed (same distance): 2ab/(a+b)\n- Relative speed (same dir): S₁-S₂\n- Relative speed (opposite): S₁+S₂\n\n**Geometry:**\n- Area of triangle = ½ × base × height\n- Area of circle = πr²\n- Circumference = 2πr\n- Volume of cube = a³\n- Volume of cylinder = πr²h\n\n**Trigonometry:**\n- sin²θ + cos²θ = 1\n- sec²θ - tan²θ = 1\n- cosec²θ - cot²θ = 1`;
  }

  if (m.includes("grammar") || m.includes("error spotting") || m.includes("rule")) {
    return `## ✏️ Top 10 Grammar Rules for SSC CGL Error Spotting\n\n**1. Subject-Verb Agreement**\n- "Each/Every/Neither/Either" → singular verb\n- ❌ Each of the boys *have* done → ✅ *has* done\n\n**2. Tense Consistency**\n- Don't mix tenses in one sentence\n- "Since" → present perfect: "He *has been* working since 2015"\n- "For" → duration: "for five years" (not "since five years")\n\n**3. Articles**\n- "An" before vowel SOUNDS: an hour, an honest man\n- "The" for unique things: The Ganga, The Sun\n- No article before: meals, games, languages\n\n**4. Prepositions**\n- Interested *in* (not for)\n- Consist *of* (not in)\n- Died *of* disease, died *from* injury\n- Prefer A *to* B (not than)\n\n**5. Comparative/Superlative**\n- Never "more taller" — just "taller"\n- "One of the best players" (plural noun)\n- "Senior/Junior/Prefer" → use "to" not "than"\n\n**6. Pronouns**\n- "Between you and *me*" (object form)\n- "Each student should bring *his* book" (not their)\n- "One should do *one's* duty" (not his)\n\n**7. Collective Nouns**\n- "The team *is* ready" (singular when acting as unit)\n- "The committee *are* divided" (plural when members disagree)\n\n**8. Uncountable Nouns**\n- Furniture, information, advice, luggage → always singular\n- ❌ "The furnitures are" → ✅ "The furniture is"\n\n**9. Neither/Either**\n- "Neither Ram *nor* Shyam" (not or)\n- Verb agrees with nearest subject: "Neither he nor they *were*"\n\n**10. Redundancy**\n- ❌ "return back" → ✅ "return"\n- ❌ "repeat again" → ✅ "repeat"\n- ❌ "revert back" → ✅ "revert"`;
  }

  if (m.includes("vocabulary") || m.includes("word")) {
    return `## 📖 Important Vocabulary for SSC CGL\n\n| Word | Meaning | Synonym | Antonym |\n|------|---------|---------|----------|\n| Arduous | Difficult | Strenuous | Easy |\n| Benevolent | Kind | Generous | Malevolent |\n| Candid | Honest | Frank | Deceptive |\n| Diligent | Hardworking | Industrious | Lazy |\n| Eloquent | Fluent | Articulate | Inarticulate |\n| Frugal | Thrifty | Economical | Extravagant |\n| Gregarious | Sociable | Outgoing | Reclusive |\n| Hostile | Unfriendly | Antagonistic | Friendly |\n| Impeccable | Flawless | Perfect | Defective |\n| Jubilant | Joyful | Elated | Sorrowful |\n| Lucid | Clear | Transparent | Confusing |\n| Meticulous | Careful | Precise | Careless |\n| Novice | Beginner | Amateur | Expert |\n| Obsolete | Outdated | Archaic | Modern |\n| Pragmatic | Practical | Realistic | Idealistic |\n| Resilient | Tough | Hardy | Fragile |\n| Serene | Calm | Peaceful | Agitated |\n| Tenacious | Persistent | Determined | Yielding |\n| Ubiquitous | Everywhere | Omnipresent | Rare |\n| Volatile | Unstable | Unpredictable | Stable |\n\n**Tips:** Learn 5 words daily with sentences. Focus on words that have appeared in previous SSC papers.`;
  }

  if (m.includes("gk") || m.includes("fact") || m.includes("static")) {
    return `## 🌍 Important GK Facts for SSC CGL\n\n**Indian History:**\n- Battle of Plassey: 1757 (Clive vs Siraj ud-Daulah)\n- Quit India Movement: 1942 ("Do or Die" — Gandhi)\n- First War of Independence: 1857\n- Jallianwala Bagh: April 13, 1919\n- Constitution adopted: Nov 26, 1949; effective Jan 26, 1950\n\n**Indian Polity:**\n- Art 14: Right to Equality\n- Art 19: Freedom of Speech\n- Art 21: Right to Life\n- Art 32: Constitutional Remedies\n- Parliament = President + Lok Sabha + Rajya Sabha\n- Money Bill originates only in Lok Sabha\n- Fundamental Duties: Art 51A (42nd Amendment)\n\n**Geography:**\n- Longest river: Ganga (2525 km)\n- Largest state: Rajasthan (area)\n- Smallest state: Goa\n- Highest peak: K2 (Godwin-Austen)\n- Tropic of Cancer: passes through 8 states\n\n**Science:**\n- SI unit of force: Newton\n- Photosynthesis: in Chloroplast\n- Vitamin D: from Sunlight\n- Hardest substance: Diamond\n- pH of water: 7\n- Blood universal donor: O group\n\n**Economy:**\n- RBI established: 1935\n- Repo Rate: Rate at which RBI lends to banks\n- Fiscal deficit = Total expenditure - Total receipts (excluding borrowings)\n- GST introduced: July 1, 2017 (101st Amendment)`;
  }

  if (m.includes("shortcut") || m.includes("trick")) {
    return `## 💡 Top Shortcuts & Tricks for SSC CGL\n\n**1. Percentage ↔ Fraction:**\n- 1/2=50%, 1/3=33.3%, 1/4=25%, 1/5=20%\n- 1/6=16.67%, 1/8=12.5%, 1/9=11.1%, 1/11=9.09%\n\n**2. Multiplication tricks:**\n- 25 × any number = number/4 × 100\n- 11 × 2-digit: put sum of digits in middle (e.g., 11×34 = 3_4, middle=7 → 374)\n\n**3. Square shortcuts:**\n- Numbers ending in 5: 35² = 3×4|25 = 1225, 75² = 7×8|25 = 5625\n- Near 100: 97² = (97-3)|(3²) = 94|09 = 9409\n\n**4. Time & Work LCM method:**\n- Always take LCM of days as total work\n- Avoids fractions completely\n- A=12d, B=18d → LCM=36. A=3/day, B=2/day. Together=5/day → 36/5=7.2d\n\n**5. Average shortcut:**\n- If one number added/removed, new avg = old avg ± (change/new count)\n\n**6. Profit & Loss:**\n- Successive discounts a% and b%: Net = a+b-ab/100\n- If CP of x items = SP of y items: Profit% = (x-y)/y × 100\n\n**7. Speed conversion:**\n- km/h → m/s: ×5/18\n- m/s → km/h: ×18/5\n\n**8. Coding-Decoding:**\n- Always check first and last letter shift\n- Common patterns: +1, +2, reverse, position swap\n\n**9. Number series:**\n- Check differences first\n- If differences increase: check if they form a pattern\n- Common: n², n³, n(n+1), primes, Fibonacci\n\n**10. Trigonometry values:**\n- sin increases 0→90°: 0, 1/2, 1/√2, √3/2, 1\n- cos decreases: reverse of sin`;
  }

  if (m.includes("current") || m.includes("affair") || m.includes("news")) {
    return currentAffairsResponse();
  }

  if (m.includes("revision") || m.includes("summary") || m.includes("quick")) {
    const topic = extractTopic(m);
    if (topic) return generateTopicContent(topic, detectSubjectFromTopic(topic), { name: "Student", completion: 0, mockAvg: 0, mocks: 0, streak: 0, weak: [], strong: [], subjects: [], scores: [], topics: [] });
    return `## ⚡ Quick Revision — SSC CGL Key Points\n\n**Quant (25 Qs, 50 marks):**\n- Percentage, P&L, SI/CI = 5-6 questions\n- Ratio, Average, Mixture = 3-4 questions\n- Time & Work, Speed = 3-4 questions\n- Geometry + Mensuration = 4-5 questions\n- Trigonometry = 3-4 questions\n\n**Reasoning (25 Qs, 50 marks):**\n- Coding-Decoding = 2-3 questions\n- Series = 2-3 questions\n- Analogy + Classification = 3-4 questions\n- Blood Relations = 1-2 questions\n\n**English (25 Qs, 50 marks):**\n- Vocabulary = 4-5 questions\n- Error Spotting = 3-4 questions\n- Cloze + RC = 10 questions\n\n**GK (25 Qs, 50 marks):**\n- Polity = 4-5 questions\n- History = 3-4 questions\n- Science = 5-6 questions\n- Geography = 3-4 questions\n\n**Exam strategy:** Attempt 85-90 questions with 85%+ accuracy. Skip uncertain GK. Start with your strongest section.`;
  }

  // Default: give formulas
  return `## 📐 SSC CGL Quick Reference\n\n**Most asked formulas:**\n- Percentage: x% of y = xy/100\n- Profit%: (SP-CP)/CP × 100\n- SI: PRT/100\n- Speed: Distance/Time\n- Average: Sum/Count\n- Area of triangle: ½bh\n\n**Most asked grammar rules:**\n- "Each/Every" → singular verb\n- "Since" → point in time, "For" → duration\n- "Prefer A to B" (not than)\n\nWould you like detailed notes on a specific topic? Try: "Give me all percentage formulas" or "Grammar rules for error spotting"`;
}

function strategyResponse(p: Profile, msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("quant")) {
    return `## 🎯 Quant Strategy for SSC CGL\n\n**Time allocation:** 15-18 minutes for 25 questions\n\n**Attempt order:**\n1. Arithmetic (Percentage, P&L, SI/CI, Ratio) — do these first, most scoring\n2. Algebra — if you know identities, quick marks\n3. Geometry — only if you're strong, skip lengthy ones\n4. Trigonometry — formula-based, quick if memorized\n5. DI — save for last, time-consuming\n\n**Accuracy tips:**\n- Never guess in Quant — negative marking hurts\n- Use approximation for DI\n- Learn fraction-percentage conversions by heart\n- Practice mental math daily\n\n**Target:** 20-22 attempts with 85%+ accuracy = 35-38 marks`;
  }
  if (m.includes("english")) {
    return `## 🎯 English Strategy for SSC CGL\n\n**Time allocation:** 12-15 minutes for 25 questions\n\n**Attempt order:**\n1. Vocabulary (Syn/Ant/OWS/Idioms) — quick, knowledge-based\n2. Error Spotting — rule-based, practice helps\n3. Sentence Improvement — similar to error spotting\n4. Cloze Test — read full passage first\n5. RC — read questions first, then passage\n\n**Tips:**\n- Learn 10 words daily with usage\n- Memorize 50 common idioms\n- Practice 5 error spotting questions daily\n- Read 1 editorial daily for comprehension speed\n\n**Target:** Attempt all 25 with 80%+ accuracy = 40+ marks`;
  }
  return `## 🎯 SSC CGL Tier-I Overall Strategy\n\n**Total:** 100 Qs | 200 marks | 60 min | −0.50 per wrong\n\n**Recommended attempt order:**\n1. Your strongest subject first (builds confidence)\n2. English (usually fastest to solve)\n3. Reasoning (moderate time)\n4. Quant (most time-consuming)\n5. GK last (no calculation, quick)\n\n**Time management:**\n- English: 12 min\n- Reasoning: 15 min\n- Quant: 18 min\n- GK: 8 min\n- Buffer: 7 min for review\n\n**Golden rules:**\n- Attempt 85-90 questions (not all 100)\n- Skip questions taking >90 seconds\n- Never guess in Quant/Reasoning\n- GK: attempt only if 80%+ sure\n- Mark for review and come back\n\n**Target for General category:** 155-165/200\n${p.mockAvg > 0 ? `\nYour current average: ${p.mockAvg}%. Gap to close: ~${Math.max(0, 75 - p.mockAvg)}%` : ""}`;
}

function currentAffairsResponse(): string {
  return `## 📰 Important Current Affairs for SSC CGL (2024-25)\n\n**Economy:**\n- India GDP growth FY24: 8.2% (fastest major economy)\n- RBI Repo Rate: 6.5% (unchanged for 10 meetings)\n- India: 5th largest economy, target 3rd by 2030\n- GST collection crossed ₹2 lakh crore in April 2024\n\n**National:**\n- New criminal laws effective July 1, 2024: BNS, BNSS, BSA\n- One Nation One Election bill introduced\n- India's first underwater metro: Kolkata (Hooghly river)\n- Bharat Ratna 2024: LK Advani, Karpoori Thakur, PV Narasimha Rao, Charan Singh, MS Swaminathan\n\n**Science & Tech:**\n- Chandrayaan-4 approved (lunar sample return, ₹2104 cr)\n- ISRO SpaDeX mission: India's first space docking experiment\n- Gaganyaan test flights ongoing\n\n**International:**\n- Nobel Physics 2024: Hopfield & Hinton (AI/neural networks)\n- Nobel Peace 2024: Nihon Hidankyo (Japanese atomic bomb survivors)\n\n**Sports:**\n- India won Thomas Cup 2024 (badminton, 2nd consecutive)\n- Paris Olympics 2024: India won 6 medals\n\n**Government Schemes:**\n- PM Surya Ghar Muft Bijli Yojana: 300 units free electricity\n- Ayushman Bharat expanded to 70+ age group\n\n*These topics have high probability of appearing in upcoming SSC CGL papers.*`;
}
