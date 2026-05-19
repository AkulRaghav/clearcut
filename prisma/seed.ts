// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PRELIMS_SUBJECTS = [
  {
    name: "General Intelligence & Reasoning",
    icon: "Brain",
    order: 1,
    topics: [
      "Analogies",
      "Symbolic & Number Analogy",
      "Figural Analogy",
      "Classification",
      "Symbolic/Number Classification",
      "Figural Classification",
      "Matrix",
      "Venn Diagrams",
      "Symbolic Operations",
      "Trends",
      "Space Orientation",
      "Space Visualization",
      "Punched Hole/Pattern Folding/Unfolding",
      "Figural Pattern Folding and Completion",
      "Embedded Figures",
      "Critical Thinking",
      "Emotional Intelligence",
      "Word Building",
      "Coding and De-coding",
      "Numerical Operations",
      "Other Sub-topics",
      "Semantic Analogy",
      "Semantic Classification",
      "Semantic Series",
      "Number Series",
      "Figural Series",
      "Problem Solving",
      "Drawing Inferences",
      "Differences",
      "Relationship Concepts",
    ],
  },
  {
    name: "General Awareness",
    icon: "Globe",
    order: 2,
    topics: [
      "History of India",
      "Indian Culture",
      "Geography of India",
      "World Geography",
      "Indian Polity & Constitution",
      "Economy",
      "General Science - Physics",
      "General Science - Chemistry",
      "General Science - Biology",
      "Current Affairs",
      "Sports",
      "Books & Authors",
      "Awards & Honours",
      "Important Days & Events",
      "Scientific Research & Inventions",
      "International & National Organizations",
      "India's Neighbours & Borders",
      "Environment & Ecology",
      "Computer & Technology Basics",
      "Miscellaneous GK",
    ],
  },
  {
    name: "Quantitative Aptitude",
    icon: "Calculator",
    order: 3,
    topics: [
      "Number Systems",
      "Computation of Whole Numbers",
      "Decimals & Fractions",
      "Percentages",
      "Ratio & Proportion",
      "Square Roots",
      "Averages",
      "Interest (Simple & Compound)",
      "Profit & Loss",
      "Discount",
      "Partnership Business",
      "Mixture & Alligation",
      "Time & Distance",
      "Time & Work",
      "Basic Algebraic Identities",
      "Graphs of Linear Equations",
      "Triangle & Its Properties",
      "Circle & Its Chords",
      "Tangents",
      "Angles subtended by Chords",
      "Common Tangents to Two Circles",
      "Triangle",
      "Regular Polygons",
      "Right Prism",
      "Right Circular Cone",
      "Right Circular Cylinder",
      "Sphere",
      "Hemispheres",
      "Rectangular Parallelepiped",
      "Regular Right Pyramid with Triangular Base",
      "Trigonometric Ratio",
      "Degree & Radian Measures",
      "Standard Identities",
      "Complementary Angles",
      "Heights & Distances",
      "Histogram",
      "Frequency Polygon",
      "Bar Diagram & Pie Chart",
      "Data Interpretation",
    ],
  },
  {
    name: "English Language",
    icon: "BookOpen",
    order: 4,
    topics: [
      "Reading Comprehension",
      "Fill in the Blanks",
      "Spellings",
      "Phrases & Idioms",
      "One Word Substitution",
      "Sentence Correction",
      "Error Spotting",
      "Cloze Passage",
      "Para Jumbles",
      "Synonyms",
      "Antonyms",
      "Active & Passive Voice",
      "Direct & Indirect Speech",
      "Sentence Improvement",
      "Comprehension Passage",
    ],
  },
];

const MAINS_SUBJECTS = [
  {
    name: "Mathematical Abilities",
    icon: "Calculator",
    order: 1,
    topics: [
      "Number System",
      "Percentage",
      "Ratio & Proportion",
      "Square Roots & Cube Roots",
      "Averages",
      "Interest",
      "Profit, Loss & Discount",
      "Mixture & Alligation",
      "Time & Distance",
      "Time & Work",
      "Boat & Stream",
      "Pipes & Cisterns",
      "Basic Algebra",
      "Linear Equations",
      "Quadratic Equations",
      "Geometry - Lines & Angles",
      "Triangle Properties & Theorems",
      "Circles & Tangents",
      "Congruence & Similarity",
      "Coordinate Geometry",
      "Area & Perimeter",
      "Volume & Surface Area",
      "Trigonometric Ratios",
      "Heights & Distances",
      "Trigonometric Identities",
      "Statistics - Mean, Median, Mode",
      "Data Interpretation - Tables",
      "Data Interpretation - Charts",
      "Data Interpretation - Graphs",
      "Pie Charts",
    ],
  },
  {
    name: "Reasoning & General Intelligence",
    icon: "Brain",
    order: 2,
    topics: [
      "Verbal & Non-Verbal Reasoning",
      "Analogies",
      "Classification",
      "Series",
      "Coding-Decoding",
      "Blood Relations",
      "Direction & Distance",
      "Input-Output",
      "Syllogism",
      "Statement & Assumptions",
      "Statement & Conclusions",
      "Statement & Arguments",
      "Cause & Effect",
      "Decision Making",
      "Seating Arrangement",
      "Scheduling",
      "Order & Ranking",
      "Calendar & Clock",
      "Cubes & Dice",
      "Venn Diagrams",
      "Data Sufficiency",
      "Critical Reasoning",
    ],
  },
  {
    name: "English Language & Comprehension",
    icon: "BookOpen",
    order: 3,
    topics: [
      "Vocabulary - Synonyms",
      "Vocabulary - Antonyms",
      "Idioms & Phrases",
      "One Word Substitution",
      "Spelling Correction",
      "Reading Comprehension (Long)",
      "Para Jumbles",
      "Cloze Test",
      "Fill in the Blanks",
      "Sentence Correction",
      "Error Spotting",
      "Active & Passive Voice",
      "Direct & Indirect Speech",
      "Sentence Improvement",
      "Para Summary",
      "Coherent Paragraphs",
    ],
  },
  {
    name: "General Awareness",
    icon: "Globe",
    order: 4,
    topics: [
      "Current Affairs (last 6 months)",
      "Static GK - History",
      "Static GK - Geography",
      "Indian Polity & Governance",
      "Constitution & Amendments",
      "Economy & Finance",
      "Budget & Economic Survey",
      "Science & Technology",
      "Physics Concepts",
      "Chemistry Concepts",
      "Biology & Environment",
      "Space & Defence",
      "Awards & Honours",
      "Sports Achievements",
      "Books & Authors",
      "Important Days",
      "International Relations",
      "National Schemes & Policies",
      "Demographic & Social Issues",
      "Computer & IT Basics",
    ],
  },
  {
    name: "Computer Knowledge",
    icon: "Monitor",
    order: 5,
    topics: [
      "Fundamentals of Computer",
      "History of Computers",
      "Input & Output Devices",
      "Memory Types (RAM, ROM, Cache)",
      "Storage Devices",
      "Operating Systems",
      "MS Office - Word",
      "MS Office - Excel",
      "MS Office - PowerPoint",
      "Internet Concepts",
      "Networking Basics",
      "Cybersecurity Basics",
      "Database Concepts",
      "Programming Basics",
      "Shortcuts & Hotkeys",
    ],
  },
  {
    name: "Statistics (For JSO Post)",
    icon: "BarChart2",
    order: 6,
    topics: [
      "Collection & Classification of Data",
      "Frequency Distribution",
      "Measures of Central Tendency",
      "Measures of Dispersion",
      "Moments, Skewness & Kurtosis",
      "Correlation & Regression",
      "Probability Theory",
      "Random Variables",
      "Probability Distributions",
      "Sampling Theory",
      "Statistical Inference",
      "Analysis of Variance (ANOVA)",
      "Time Series Analysis",
      "Index Numbers",
      "Official Statistics in India",
    ],
  },
];

async function main() {
  console.log("🌱 Seeding database...");

  // Create demo user
  const passwordHash = await bcrypt.hash("demo1234", 12);
  await prisma.user.upsert({
    where: { email: "demo@clearcut.app" },
    update: {},
    create: {
      email: "demo@clearcut.app",
      name: "Demo User",
      passwordHash,
    },
  });

  // Seed Prelims subjects and topics
  for (const subjectData of PRELIMS_SUBJECTS) {
    const subject = await prisma.subject.upsert({
      where: {
        id: `prelims-${subjectData.order}`,
      },
      update: {
        name: subjectData.name,
        icon: subjectData.icon,
      },
      create: {
        id: `prelims-${subjectData.order}`,
        name: subjectData.name,
        phase: "PRELIMS",
        order: subjectData.order,
        icon: subjectData.icon,
      },
    });

    for (let i = 0; i < subjectData.topics.length; i++) {
      const topicName = subjectData.topics[i];
      await prisma.topic.upsert({
        where: {
          id: `prelims-${subjectData.order}-${i + 1}`,
        },
        update: { name: topicName },
        create: {
          id: `prelims-${subjectData.order}-${i + 1}`,
          name: topicName,
          subjectId: subject.id,
          order: i + 1,
        },
      });
    }
  }

  // Seed Mains subjects and topics
  for (const subjectData of MAINS_SUBJECTS) {
    const subject = await prisma.subject.upsert({
      where: {
        id: `mains-${subjectData.order}`,
      },
      update: {
        name: subjectData.name,
        icon: subjectData.icon,
      },
      create: {
        id: `mains-${subjectData.order}`,
        name: subjectData.name,
        phase: "MAINS",
        order: subjectData.order,
        icon: subjectData.icon,
      },
    });

    for (let i = 0; i < subjectData.topics.length; i++) {
      const topicName = subjectData.topics[i];
      await prisma.topic.upsert({
        where: {
          id: `mains-${subjectData.order}-${i + 1}`,
        },
        update: { name: topicName },
        create: {
          id: `mains-${subjectData.order}-${i + 1}`,
          name: topicName,
          subjectId: subject.id,
          order: i + 1,
        },
      });
    }
  }

  console.log("✅ Seed complete!");
  console.log("📧 Demo login: demo@clearcut.app / demo1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
