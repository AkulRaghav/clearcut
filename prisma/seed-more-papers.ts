// prisma/seed-more-papers.ts — Adds 200+ more mock papers
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Adding more mock papers...");

  const papers: { id: string; title: string; desc: string; cat: string; diff: string; dur: number; marks: number }[] = [];

  // Full Length — 20 Easy, 20 Medium, 20 Hard = 60
  for (let i = 1; i <= 20; i++) {
    papers.push({ id: `fl-easy-${i}`, title: `Full Mock Easy ${i}`, desc: "Complete prelims simulation — easy level", cat: "FULL_LENGTH", diff: "EASY", dur: 60, marks: 200 });
    papers.push({ id: `fl-medium-${i}`, title: `Full Mock Medium ${i}`, desc: "Moderate difficulty full-length prelims simulation", cat: "FULL_LENGTH", diff: "MEDIUM", dur: 60, marks: 200 });
    papers.push({ id: `fl-hard-${i}`, title: `Full Mock Hard ${i}`, desc: "Challenging full-length mock for advanced preparation", cat: "FULL_LENGTH", diff: "HARD", dur: 60, marks: 200 });
  }

  // Quant — 15 Easy, 15 Medium, 15 Hard = 45
  for (let i = 1; i <= 15; i++) {
    papers.push({ id: `q-easy-${i}`, title: `Quant Easy ${i}`, desc: "Basic arithmetic, percentages, and number system", cat: "QUANT", diff: "EASY", dur: 20, marks: 50 });
    papers.push({ id: `q-medium-${i}`, title: `Quant Medium ${i}`, desc: "Intermediate algebra, geometry, and word problems", cat: "QUANT", diff: "MEDIUM", dur: 25, marks: 50 });
    papers.push({ id: `q-hard-${i}`, title: `Quant Hard ${i}`, desc: "Advanced mensuration, trigonometry, and DI", cat: "QUANT", diff: "HARD", dur: 30, marks: 50 });
  }

  // Reasoning — 15 Easy, 15 Medium, 15 Hard = 45
  for (let i = 1; i <= 15; i++) {
    papers.push({ id: `r-easy-${i}`, title: `Reasoning Easy ${i}`, desc: "Basic coding, series, and classification", cat: "REASONING", diff: "EASY", dur: 20, marks: 50 });
    papers.push({ id: `r-medium-${i}`, title: `Reasoning Medium ${i}`, desc: "Blood relations, directions, and syllogisms", cat: "REASONING", diff: "MEDIUM", dur: 25, marks: 50 });
    papers.push({ id: `r-hard-${i}`, title: `Reasoning Hard ${i}`, desc: "Complex arrangements, puzzles, and critical reasoning", cat: "REASONING", diff: "HARD", dur: 30, marks: 50 });
  }

  // English — 15 Easy, 15 Medium, 15 Hard = 45
  for (let i = 1; i <= 15; i++) {
    papers.push({ id: `e-easy-${i}`, title: `English Easy ${i}`, desc: "Vocabulary, synonyms, and basic grammar", cat: "ENGLISH", diff: "EASY", dur: 15, marks: 50 });
    papers.push({ id: `e-medium-${i}`, title: `English Medium ${i}`, desc: "Idioms, error spotting, and sentence improvement", cat: "ENGLISH", diff: "MEDIUM", dur: 20, marks: 50 });
    papers.push({ id: `e-hard-${i}`, title: `English Hard ${i}`, desc: "Comprehension, cloze test, and para jumbles", cat: "ENGLISH", diff: "HARD", dur: 25, marks: 50 });
  }

  // GK — 10 Easy, 10 Medium, 10 Hard = 30
  for (let i = 1; i <= 10; i++) {
    papers.push({ id: `g-easy-${i}`, title: `GK Easy ${i}`, desc: "Basic history, geography, and science", cat: "GK", diff: "EASY", dur: 15, marks: 50 });
    papers.push({ id: `g-medium-${i}`, title: `GK Medium ${i}`, desc: "Polity, economy, and current affairs", cat: "GK", diff: "MEDIUM", dur: 20, marks: 50 });
    papers.push({ id: `g-hard-${i}`, title: `GK Hard ${i}`, desc: "Advanced static GK and analysis", cat: "GK", diff: "HARD", dur: 20, marks: 50 });
  }

  console.log(`  Creating ${papers.length} papers...`);

  for (const p of papers) {
    await prisma.mockPaper.upsert({
      where: { id: p.id },
      update: { title: p.title },
      create: {
        id: p.id,
        title: p.title,
        description: p.desc,
        category: p.cat,
        difficulty: p.diff,
        duration: p.dur,
        totalMarks: p.marks,
        negativeMarking: 0.5,
        isActive: true,
      },
    });
  }

  const total = await prisma.mockPaper.count();
  const byCategory = await prisma.mockPaper.groupBy({ by: ["category"], _count: true });
  const byDifficulty = await prisma.mockPaper.groupBy({ by: ["difficulty"], _count: true });

  console.log(`\n✅ Done!`);
  console.log(`  Total papers: ${total}`);
  console.log(`  By category: ${byCategory.map(c => `${c.category}:${c._count}`).join(", ")}`);
  console.log(`  By difficulty: ${byDifficulty.map(d => `${d.difficulty}:${d._count}`).join(", ")}`);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
