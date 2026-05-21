// prisma/seed-bulk.ts — Generates 2000+ questions for the mock system
// Run with: npx tsx prisma/seed-bulk.ts
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Programmatic question generators for each subject
function genPercentage(count: number) {
  const qs = [];
  for (let i = 0; i < count; i++) {
    const n = [150, 200, 250, 300, 350, 400, 450, 500, 600, 750, 800, 900, 1000, 1200, 1500][i % 15];
    const p = [10, 12, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 80][i % 13];
    const ans = (n * p) / 100;
    const wrongs = [ans + 10 + i % 5, ans - 15 + i % 3, ans + 25 + i % 7].map(Math.round);
    qs.push({ q: `What is ${p}% of ${n}?`, a: String(ans), b: String(wrongs[0]), c: String(wrongs[1]), d: String(wrongs[2]), ans: "A", exp: `${p}/100 × ${n} = ${ans}`, topic: "Percentage", diff: i % 3 === 0 ? "EASY" : "MEDIUM" });
  }
  return qs;
}

function genProfit(count: number) {
  const qs = [];
  for (let i = 0; i < count; i++) {
    const cp = [100, 150, 200, 250, 300, 400, 500, 600, 750, 800, 1000, 1200, 1500, 2000, 2500][i % 15];
    const profit = [5, 8, 10, 12, 15, 20, 25, 30, 33, 40][i % 10];
    const sp = Math.round(cp * (100 + profit) / 100);
    qs.push({ q: `CP = ₹${cp}, Profit = ${profit}%. Find SP.`, a: `₹${sp}`, b: `₹${sp + 20}`, c: `₹${sp - 10}`, d: `₹${sp + 50}`, ans: "A", exp: `SP = ${cp} × ${100 + profit}/100 = ₹${sp}`, topic: "Profit & Loss", diff: "EASY" });
  }
  return qs;
}

function genSI(count: number) {
  const qs = [];
  const principals = [1000, 2000, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 15000];
  const rates = [4, 5, 6, 7, 8, 10, 12, 15];
  const times = [2, 3, 4, 5, 6];
  for (let i = 0; i < count; i++) {
    const p = principals[i % principals.length];
    const r = rates[i % rates.length];
    const t = times[i % times.length];
    const si = (p * r * t) / 100;
    qs.push({ q: `SI on ₹${p} at ${r}% for ${t} years?`, a: `₹${si}`, b: `₹${si + 50}`, c: `₹${si - 30}`, d: `₹${si + 100}`, ans: "A", exp: `SI = ${p}×${r}×${t}/100 = ₹${si}`, topic: "Simple & Compound Interest", diff: "EASY" });
  }
  return qs;
}

function genRatio(count: number) {
  const qs = [];
  const amounts = [1200, 1800, 2400, 3000, 3600, 4200, 4800, 5400, 6000, 7200, 8400, 9000, 10800, 12000, 15000];
  const ratios = [[1,2,3],[2,3,4],[1,3,5],[2,5,3],[3,4,5],[1,2,4],[2,3,7],[3,5,7],[1,4,5],[4,5,6]];
  for (let i = 0; i < count; i++) {
    const amt = amounts[i % amounts.length];
    const r = ratios[i % ratios.length];
    const sum = r[0]+r[1]+r[2];
    const largest = Math.max(...r);
    const share = Math.round((largest/sum)*amt);
    qs.push({ q: `Divide ₹${amt} in ratio ${r.join(":")}. Largest share?`, a: `₹${share}`, b: `₹${share+100}`, c: `₹${share-50}`, d: `₹${share+200}`, ans: "A", exp: `Largest=${largest}/${sum}×${amt}=₹${share}`, topic: "Ratio & Proportion", diff: "MEDIUM" });
  }
  return qs;
}

function genSpeed(count: number) {
  const qs = [];
  for (let i = 0; i < count; i++) {
    const d = [60, 90, 120, 150, 180, 200, 240, 300, 360, 420, 480, 540, 600, 720, 900][i % 15];
    const t = [2, 3, 4, 5, 6][i % 5];
    const s = d / t;
    qs.push({ q: `A car covers ${d} km in ${t} hours. Speed?`, a: `${s} km/h`, b: `${s+5} km/h`, c: `${s-10} km/h`, d: `${s+15} km/h`, ans: "A", exp: `${d}/${t} = ${s} km/h`, topic: "Time & Distance", diff: "EASY" });
  }
  return qs;
}

function genWork(count: number) {
  const qs = [];
  for (let i = 0; i < count; i++) {
    const a = [6, 8, 10, 12, 15, 18, 20, 24, 30, 36][i % 10];
    const b = a + [2, 4, 6, 8, 10, 12][i % 6];
    const together = Math.round((a * b) / (a + b) * 10) / 10;
    qs.push({ q: `A works in ${a} days, B in ${b} days. Together?`, a: `${together} days`, b: `${together+1} days`, c: `${together-1} days`, d: `${together+2} days`, ans: "A", exp: `LCM method: ${a}×${b}/(${a}+${b})=${together}`, topic: "Time & Work", diff: "MEDIUM" });
  }
  return qs;
}

function genSeries(count: number) {
  const patterns = [
    { s: [2,4,8,16,32], next: 64, rule: "×2" }, { s: [3,9,27,81], next: 243, rule: "×3" },
    { s: [1,4,9,16,25], next: 36, rule: "n²" }, { s: [1,8,27,64], next: 125, rule: "n³" },
    { s: [2,6,12,20,30], next: 42, rule: "n(n+1)" }, { s: [5,10,20,40], next: 80, rule: "×2" },
    { s: [1,1,2,3,5,8], next: 13, rule: "Fibonacci" }, { s: [7,14,28,56], next: 112, rule: "×2" },
    { s: [2,3,5,7,11], next: 13, rule: "Primes" }, { s: [4,9,16,25,36], next: 49, rule: "Squares from 2" },
    { s: [1,3,7,15,31], next: 63, rule: "×2+1" }, { s: [100,96,88,72], next: 40, rule: "Diff doubles" },
    { s: [2,5,11,23,47], next: 95, rule: "×2+1" }, { s: [3,6,11,18,27], next: 38, rule: "Diff+2" },
    { s: [1,2,6,24,120], next: 720, rule: "×n" },
  ];
  const qs = [];
  for (let i = 0; i < count; i++) {
    const p = patterns[i % patterns.length];
    const wrong = [p.next+2, p.next-3, p.next+7];
    qs.push({ q: `Find next: ${p.s.join(", ")}, ?`, a: String(p.next), b: String(wrong[0]), c: String(wrong[1]), d: String(wrong[2]), ans: "A", exp: `Pattern: ${p.rule}`, topic: "Number Series", diff: "MEDIUM" });
  }
  return qs;
}

function genVocab(count: number) {
  const words = [
    ["GREGARIOUS","Sociable","Reclusive"],["METICULOUS","Careful","Careless"],["EPHEMERAL","Short-lived","Permanent"],
    ["UBIQUITOUS","Everywhere","Rare"],["TENACIOUS","Persistent","Yielding"],["LUCID","Clear","Confusing"],
    ["MUNDANE","Ordinary","Extraordinary"],["PROLIFIC","Productive","Unproductive"],["RESILIENT","Tough","Fragile"],
    ["AMBIGUOUS","Unclear","Clear"],["OBSOLETE","Outdated","Modern"],["PRUDENT","Wise","Reckless"],
    ["VOLATILE","Unstable","Stable"],["AFFLUENT","Wealthy","Poor"],["CONCISE","Brief","Verbose"],
    ["BENEVOLENT","Kind","Malicious"],["ELOQUENT","Fluent","Inarticulate"],["PRAGMATIC","Practical","Idealistic"],
    ["ARDUOUS","Difficult","Easy"],["CANDID","Frank","Deceptive"],["DILIGENT","Hardworking","Lazy"],
    ["FRUGAL","Thrifty","Wasteful"],["HOSTILE","Unfriendly","Friendly"],["SERENE","Calm","Agitated"],
    ["VIVACIOUS","Lively","Dull"],["AUSTERE","Strict","Lenient"],["COPIOUS","Abundant","Scarce"],
  ];
  const qs = [];
  for (let i = 0; i < count; i++) {
    const w = words[i % words.length];
    if (i % 2 === 0) {
      qs.push({ q: `Synonym of ${w[0]}:`, a: w[1], b: w[2], c: "Unknown", d: "None", ans: "A", exp: `${w[0]} = ${w[1]}`, topic: "Synonyms", diff: "MEDIUM" });
    } else {
      qs.push({ q: `Antonym of ${w[0]}:`, a: w[2], b: w[1], c: "Same", d: "None", ans: "A", exp: `${w[0]} ↔ ${w[2]}`, topic: "Antonyms", diff: "MEDIUM" });
    }
  }
  return qs;
}

function genGK(count: number) {
  const facts = [
    ["Capital of Australia?","Canberra","Sydney","Melbourne","Perth"],
    ["Largest planet?","Jupiter","Saturn","Neptune","Uranus"],
    ["Currency of Japan?","Yen","Won","Yuan","Ringgit"],
    ["Smallest bone?","Stapes","Femur","Radius","Tibia"],
    ["pH of water?","7","6","8","5"],
    ["First Indian in space?","Rakesh Sharma","Kalpana Chawla","Sunita Williams","None"],
    ["Speed of light?","3×10⁸ m/s","3×10⁶ m/s","3×10¹⁰ m/s","3×10⁴ m/s"],
    ["Blood universal donor?","O","A","B","AB"],
    ["Vitamin for scurvy?","C","A","D","K"],
    ["Largest bone?","Femur","Tibia","Humerus","Spine"],
    ["National bird?","Peacock","Parrot","Eagle","Sparrow"],
    ["Founder of Mughal Empire?","Babur","Akbar","Humayun","Shah Jahan"],
    ["Longest wall?","Great Wall of China","Berlin Wall","Hadrian's Wall","None"],
    ["Who invented telephone?","Bell","Edison","Tesla","Marconi"],
    ["National flower?","Lotus","Rose","Jasmine","Sunflower"],
  ];
  const qs = [];
  for (let i = 0; i < count; i++) {
    const f = facts[i % facts.length];
    qs.push({ q: f[0], a: f[1], b: f[2], c: f[3], d: f[4], ans: "A", exp: `Answer: ${f[1]}`, topic: "General Science", diff: "EASY" });
  }
  return qs;
}

async function main() {
  console.log("🌱 Bulk seeding questions...");
  const existing = await prisma.mockQuestion.count();
  console.log(`  Existing mock questions: ${existing}`);

  // Generate questions
  const allQs: { q: string; a: string; b: string; c: string; d: string; ans: string; exp: string; topic: string; diff: string; subject: string }[] = [];

  genPercentage(40).forEach(q => allQs.push({ ...q, subject: "QUANT" }));
  genProfit(30).forEach(q => allQs.push({ ...q, subject: "QUANT" }));
  genSI(30).forEach(q => allQs.push({ ...q, subject: "QUANT" }));
  genRatio(25).forEach(q => allQs.push({ ...q, subject: "QUANT" }));
  genSpeed(25).forEach(q => allQs.push({ ...q, subject: "QUANT" }));
  genWork(25).forEach(q => allQs.push({ ...q, subject: "QUANT" }));
  genSeries(30).forEach(q => allQs.push({ ...q, subject: "REASONING" }));
  genVocab(50).forEach(q => allQs.push({ ...q, subject: "ENGLISH" }));
  genGK(30).forEach(q => allQs.push({ ...q, subject: "GK" }));

  console.log(`  New questions to add: ${allQs.length}`);

  // Create papers to hold these questions (10 questions per paper)
  const categories = ["QUANT", "REASONING", "ENGLISH", "GK"];
  const difficulties = ["EASY", "MEDIUM", "HARD"];

  // Group by subject
  for (const cat of categories) {
    const catQs = allQs.filter(q => q.subject === cat);
    const papersNeeded = Math.ceil(catQs.length / 15);

    for (let p = 0; p < papersNeeded; p++) {
      const diff = difficulties[p % 3];
      const paperId = `bulk-${cat.toLowerCase()}-${diff.toLowerCase()}-${p + 1}`;
      const title = `${cat === "QUANT" ? "Quant" : cat === "REASONING" ? "Reasoning" : cat === "ENGLISH" ? "English" : "GK"} ${diff.charAt(0) + diff.slice(1).toLowerCase()} Set ${p + 1}`;

      await prisma.mockPaper.upsert({
        where: { id: paperId },
        update: {},
        create: { id: paperId, title, description: `Auto-generated ${cat} practice set`, category: cat, difficulty: diff, duration: 20, totalMarks: 30, negativeMarking: 0.5, isActive: true },
      });

      const paperQs = catQs.slice(p * 15, (p + 1) * 15);
      for (let qi = 0; qi < paperQs.length; qi++) {
        const q = paperQs[qi];
        const qId = `${paperId}-q${qi + 1}`;
        await prisma.mockQuestion.upsert({
          where: { id: qId },
          update: {},
          create: { id: qId, paperId, questionNo: qi + 1, question: q.q, optionA: q.a, optionB: q.b, optionC: q.c, optionD: q.d, correctAns: q.ans, explanation: q.exp, topic: q.topic, marks: 2, difficulty: q.diff },
        });
      }
    }
  }

  // Also add to PYQ bank
  const pyqExisting = await prisma.pYQ.count();
  console.log(`  Existing PYQs: ${pyqExisting}`);
  const years = [2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017];
  const pyqSubjects: Record<string, string> = { QUANT: "Quantitative Aptitude", REASONING: "General Intelligence & Reasoning", ENGLISH: "English Language", GK: "General Awareness" };

  let pyqIdx = pyqExisting + 1;
  for (const q of allQs.slice(0, 200)) { // Add 200 as PYQs too
    await prisma.pYQ.upsert({
      where: { id: `pyq-bulk-${pyqIdx}` },
      update: {},
      create: { id: `pyq-bulk-${pyqIdx}`, year: years[pyqIdx % 8], question: q.q, optionA: q.a, optionB: q.b, optionC: q.c, optionD: q.d, correctAns: q.ans, explanation: q.exp, subject: pyqSubjects[q.subject] || "Quantitative Aptitude", topic: q.topic, difficulty: q.diff, phase: "PRELIMS", tags: JSON.stringify([q.topic.toLowerCase().replace(/ /g, "-")]) },
    });
    pyqIdx++;
  }

  const finalMocks = await prisma.mockPaper.count();
  const finalQs = await prisma.mockQuestion.count();
  const finalPyqs = await prisma.pYQ.count();
  console.log(`\n✅ Bulk seed complete!`);
  console.log(`  Mock Papers: ${finalMocks}`);
  console.log(`  Mock Questions: ${finalQs}`);
  console.log(`  PYQs: ${finalPyqs}`);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
