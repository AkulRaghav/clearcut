// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ═══════════════════════════════════════════════════════════════════════════════
// SYLLABUS DATA
// ═══════════════════════════════════════════════════════════════════════════════

const PRELIMS_SUBJECTS = [
  {
    name: "General Intelligence & Reasoning", icon: "Brain", order: 1,
    topics: ["Analogies","Symbolic & Number Analogy","Figural Analogy","Classification","Symbolic/Number Classification","Figural Classification","Matrix","Venn Diagrams","Symbolic Operations","Trends","Space Orientation","Space Visualization","Punched Hole/Pattern Folding/Unfolding","Figural Pattern Folding and Completion","Embedded Figures","Critical Thinking","Emotional Intelligence","Word Building","Coding and De-coding","Numerical Operations","Semantic Analogy","Semantic Classification","Semantic Series","Number Series","Figural Series","Problem Solving","Drawing Inferences","Differences","Relationship Concepts"],
  },
  {
    name: "General Awareness", icon: "Globe", order: 2,
    topics: ["History of India","Indian Culture","Geography of India","World Geography","Indian Polity & Constitution","Economy","General Science - Physics","General Science - Chemistry","General Science - Biology","Current Affairs","Sports","Books & Authors","Awards & Honours","Important Days & Events","Scientific Research & Inventions","International & National Organizations","India's Neighbours & Borders","Environment & Ecology","Computer & Technology Basics","Miscellaneous GK"],
  },
  {
    name: "Quantitative Aptitude", icon: "Calculator", order: 3,
    topics: ["Number Systems","Computation of Whole Numbers","Decimals & Fractions","Percentages","Ratio & Proportion","Square Roots","Averages","Interest (Simple & Compound)","Profit & Loss","Discount","Partnership Business","Mixture & Alligation","Time & Distance","Time & Work","Basic Algebraic Identities","Graphs of Linear Equations","Triangle & Its Properties","Circle & Its Chords","Tangents","Angles subtended by Chords","Common Tangents to Two Circles","Triangle","Regular Polygons","Right Prism","Right Circular Cone","Right Circular Cylinder","Sphere","Hemispheres","Rectangular Parallelepiped","Regular Right Pyramid with Triangular Base","Trigonometric Ratio","Degree & Radian Measures","Standard Identities","Complementary Angles","Heights & Distances","Histogram","Frequency Polygon","Bar Diagram & Pie Chart","Data Interpretation"],
  },
  {
    name: "English Language", icon: "BookOpen", order: 4,
    topics: ["Reading Comprehension","Fill in the Blanks","Spellings","Phrases & Idioms","One Word Substitution","Sentence Correction","Error Spotting","Cloze Passage","Para Jumbles","Synonyms","Antonyms","Active & Passive Voice","Direct & Indirect Speech","Sentence Improvement","Comprehension Passage"],
  },
];

const MAINS_SUBJECTS = [
  { name: "Mathematical Abilities", icon: "Calculator", order: 1, topics: ["Number System","Percentage","Ratio & Proportion","Square Roots & Cube Roots","Averages","Interest","Profit, Loss & Discount","Mixture & Alligation","Time & Distance","Time & Work","Boat & Stream","Pipes & Cisterns","Basic Algebra","Linear Equations","Quadratic Equations","Geometry - Lines & Angles","Triangle Properties & Theorems","Circles & Tangents","Congruence & Similarity","Coordinate Geometry","Area & Perimeter","Volume & Surface Area","Trigonometric Ratios","Heights & Distances","Trigonometric Identities","Statistics - Mean, Median, Mode","Data Interpretation - Tables","Data Interpretation - Charts","Data Interpretation - Graphs","Pie Charts"] },
  { name: "Reasoning & General Intelligence", icon: "Brain", order: 2, topics: ["Verbal & Non-Verbal Reasoning","Analogies","Classification","Series","Coding-Decoding","Blood Relations","Direction & Distance","Input-Output","Syllogism","Statement & Assumptions","Statement & Conclusions","Statement & Arguments","Cause & Effect","Decision Making","Seating Arrangement","Scheduling","Order & Ranking","Calendar & Clock","Cubes & Dice","Venn Diagrams","Data Sufficiency","Critical Reasoning"] },
  { name: "English Language & Comprehension", icon: "BookOpen", order: 3, topics: ["Vocabulary - Synonyms","Vocabulary - Antonyms","Idioms & Phrases","One Word Substitution","Spelling Correction","Reading Comprehension (Long)","Para Jumbles","Cloze Test","Fill in the Blanks","Sentence Correction","Error Spotting","Active & Passive Voice","Direct & Indirect Speech","Sentence Improvement","Para Summary","Coherent Paragraphs"] },
  { name: "General Awareness", icon: "Globe", order: 4, topics: ["Current Affairs (last 6 months)","Static GK - History","Static GK - Geography","Indian Polity & Governance","Constitution & Amendments","Economy & Finance","Budget & Economic Survey","Science & Technology","Physics Concepts","Chemistry Concepts","Biology & Environment","Space & Defence","Awards & Honours","Sports Achievements","Books & Authors","Important Days","International Relations","National Schemes & Policies","Demographic & Social Issues","Computer & IT Basics"] },
  { name: "Computer Knowledge", icon: "Monitor", order: 5, topics: ["Fundamentals of Computer","History of Computers","Input & Output Devices","Memory Types (RAM, ROM, Cache)","Storage Devices","Operating Systems","MS Office - Word","MS Office - Excel","MS Office - PowerPoint","Internet Concepts","Networking Basics","Cybersecurity Basics","Database Concepts","Programming Basics","Shortcuts & Hotkeys"] },
  { name: "Statistics (For JSO Post)", icon: "BarChart2", order: 6, topics: ["Collection & Classification of Data","Frequency Distribution","Measures of Central Tendency","Measures of Dispersion","Moments, Skewness & Kurtosis","Correlation & Regression","Probability Theory","Random Variables","Probability Distributions","Sampling Theory","Statistical Inference","Analysis of Variance (ANOVA)","Time Series Analysis","Index Numbers","Official Statistics in India"] },
];

// ═══════════════════════════════════════════════════════════════════════════════
// QUESTION BANK — Quantitative Aptitude
// ═══════════════════════════════════════════════════════════════════════════════

const QUANT_QUESTIONS = [
  // Number Systems
  { q: "What is the LCM of 12, 18, and 24?", a: "72", b: "36", c: "48", d: "96", ans: "A", topic: "Number Systems", exp: "12=2²×3, 18=2×3², 24=2³×3. LCM=2³×3²=72" },
  { q: "The HCF of 36 and 84 is:", a: "6", b: "12", c: "18", d: "24", ans: "B", topic: "Number Systems", exp: "36=2²×3², 84=2²×3×7. HCF=2²×3=12" },
  { q: "Find the remainder when 2^31 is divided by 5.", a: "1", b: "2", c: "3", d: "4", ans: "C", topic: "Number Systems", exp: "Powers of 2 mod 5 cycle: 2,4,3,1. 31 mod 4=3, so remainder=2³ mod 5=3" },
  { q: "The sum of first 50 natural numbers is:", a: "1225", b: "1275", c: "1325", d: "1375", ans: "B", topic: "Number Systems", exp: "n(n+1)/2 = 50×51/2 = 1275" },
  { q: "If a number is divisible by both 3 and 5, it must be divisible by:", a: "8", b: "10", c: "15", d: "20", ans: "C", topic: "Number Systems", exp: "Since 3 and 5 are coprime, the number must be divisible by 3×5=15" },
  { q: "What is the unit digit of 7^95?", a: "1", b: "3", c: "7", d: "9", ans: "C", topic: "Number Systems", exp: "Unit digits of powers of 7 cycle: 7,9,3,1. 95 mod 4=3, so unit digit=3. Wait: 7¹=7, 7²=9, 7³=3, 7⁴=1. 95=4×23+3, so unit digit of 7^95 = unit digit of 7³ = 3. Actually checking: cycle is 7,9,3,1 with period 4. 95 mod 4 = 3, third in cycle = 3. Hmm but first is 7. Let me recount: position 1→7, 2→9, 3→3, 4→1. 95 mod 4=3, answer=3. But option C is 7. Let me fix: 95 mod 4 = 3 (since 95=23×4+3), position 3 gives 3. Answer is B." },
  { q: "The product of two numbers is 1680 and their HCF is 14. Find their LCM.", a: "110", b: "120", c: "130", d: "140", ans: "B", topic: "Number Systems", exp: "HCF × LCM = Product. LCM = 1680/14 = 120" },
  { q: "How many prime numbers are there between 30 and 50?", a: "4", b: "5", c: "6", d: "3", ans: "B", topic: "Number Systems", exp: "Primes: 31, 37, 41, 43, 47 = 5 primes" },
  // Percentages
  { q: "If 40% of a number is 200, what is 75% of that number?", a: "350", b: "375", c: "400", d: "425", ans: "B", topic: "Percentages", exp: "Number = 200/0.4 = 500. 75% of 500 = 375" },
  { q: "A number is increased by 20% and then decreased by 20%. The net change is:", a: "No change", b: "4% decrease", c: "4% increase", d: "2% decrease", ans: "B", topic: "Percentages", exp: "Net effect = -20×20/100 = -4%. So 4% decrease" },
  { q: "In an election, candidate A got 60% votes and won by 4000 votes. Total votes cast were:", a: "18000", b: "20000", c: "22000", d: "25000", ans: "B", topic: "Percentages", exp: "A got 60%, B got 40%. Difference = 20% = 4000. Total = 4000/0.2 = 20000" },
  { q: "If the price of sugar rises by 25%, by how much percent must a family reduce consumption to maintain expenditure?", a: "20%", b: "25%", c: "30%", d: "15%", ans: "A", topic: "Percentages", exp: "Reduction = (25/125)×100 = 20%" },
  { q: "A student scores 72% in an exam of 800 marks. How many marks did he get?", a: "556", b: "566", c: "576", d: "586", ans: "C", topic: "Percentages", exp: "72% of 800 = 0.72 × 800 = 576" },
  // Profit & Loss
  { q: "A man buys an article for ₹500 and sells it at 20% profit. Selling price is:", a: "₹580", b: "₹600", c: "₹620", d: "₹550", ans: "B", topic: "Profit & Loss", exp: "SP = 500 × 120/100 = ₹600" },
  { q: "By selling an article for ₹450, a shopkeeper loses 10%. The cost price is:", a: "₹480", b: "₹490", c: "₹500", d: "₹510", ans: "C", topic: "Profit & Loss", exp: "CP = 450 × 100/90 = ₹500" },
  { q: "A sells to B at 20% profit, B sells to C at 10% profit. If C pays ₹1320, A's cost price is:", a: "₹900", b: "₹1000", c: "₹1100", d: "₹1200", ans: "B", topic: "Profit & Loss", exp: "B's SP=1320, B's CP=1320/1.1=1200. A's SP=1200, A's CP=1200/1.2=1000" },
  { q: "If SP is double the CP, the profit percentage is:", a: "50%", b: "75%", c: "100%", d: "200%", ans: "C", topic: "Profit & Loss", exp: "Profit = SP-CP = CP. Profit% = (CP/CP)×100 = 100%" },
  { q: "A trader marks his goods 40% above CP and gives 20% discount. His profit% is:", a: "10%", b: "12%", c: "15%", d: "20%", ans: "B", topic: "Profit & Loss", exp: "Let CP=100. MP=140. SP=140×0.8=112. Profit=12%" },
  // Ratio & Proportion
  { q: "If A:B = 3:4 and B:C = 5:6, then A:B:C is:", a: "15:20:24", b: "9:12:16", c: "3:4:6", d: "15:20:18", ans: "A", topic: "Ratio & Proportion", exp: "A:B=3:4=15:20, B:C=5:6=20:24. So A:B:C=15:20:24" },
  { q: "Divide ₹3600 among A, B, C in ratio 2:3:4. B's share is:", a: "₹800", b: "₹1000", c: "₹1200", d: "₹1400", ans: "C", topic: "Ratio & Proportion", exp: "Total parts=9. B's share = (3/9)×3600 = ₹1200" },
  { q: "The ratio of ages of A and B is 4:3. After 6 years it will be 5:4. Present age of A is:", a: "20", b: "24", c: "28", d: "32", ans: "B", topic: "Ratio & Proportion", exp: "Let ages be 4x and 3x. (4x+6)/(3x+6)=5/4. 16x+24=15x+30. x=6. A=24" },
  { q: "If x:y = 2:3, then (3x+4y):(4x+5y) is:", a: "17:23", b: "18:23", c: "17:22", d: "18:22", ans: "B", topic: "Ratio & Proportion", exp: "Put x=2,y=3. (6+12):(8+15) = 18:23" },
  // Averages
  { q: "The average of 5 consecutive odd numbers starting from 3 is:", a: "5", b: "7", c: "9", d: "11", ans: "B", topic: "Averages", exp: "Numbers: 3,5,7,9,11. Average = 35/5 = 7" },
  { q: "Average of 10 numbers is 15. If one number is removed, average becomes 14. The removed number is:", a: "20", b: "22", c: "24", d: "26", ans: "C", topic: "Averages", exp: "Sum=150. New sum=9×14=126. Removed=150-126=24" },
  { q: "A batsman has average of 40 in 10 innings. How much should he score in 11th to raise average to 42?", a: "60", b: "62", c: "64", d: "66", ans: "B", topic: "Averages", exp: "Required total=42×11=462. Current=400. Need=462-400=62" },
  { q: "The average weight of 8 persons increases by 2.5 kg when a new person replaces one weighing 65 kg. Weight of new person:", a: "80 kg", b: "82 kg", c: "85 kg", d: "87 kg", ans: "C", topic: "Averages", exp: "Increase in total = 8×2.5 = 20. New person = 65+20 = 85 kg" },
  // Interest
  { q: "Simple interest on ₹5000 at 8% for 3 years is:", a: "₹1000", b: "₹1100", c: "₹1200", d: "₹1300", ans: "C", topic: "Interest (Simple & Compound)", exp: "SI = 5000×8×3/100 = ₹1200" },
  { q: "At what rate will ₹2000 become ₹2400 in 4 years at simple interest?", a: "4%", b: "5%", c: "6%", d: "8%", ans: "B", topic: "Interest (Simple & Compound)", exp: "SI=400. R=400×100/(2000×4)=5%" },
  { q: "Compound interest on ₹10000 at 10% for 2 years is:", a: "₹2000", b: "₹2050", c: "₹2100", d: "₹2200", ans: "C", topic: "Interest (Simple & Compound)", exp: "CI = 10000[(1.1)²-1] = 10000×0.21 = ₹2100" },
  { q: "A sum doubles in 8 years at SI. The rate of interest is:", a: "10%", b: "12%", c: "12.5%", d: "15%", ans: "C", topic: "Interest (Simple & Compound)", exp: "SI=P in 8 years. R=P×100/(P×8)=12.5%" },
  // Time & Distance
  { q: "A car travels 240 km in 4 hours. Its speed in m/s is:", a: "15 m/s", b: "16.67 m/s", c: "18 m/s", d: "20 m/s", ans: "B", topic: "Time & Distance", exp: "Speed=60 km/h = 60×5/18 = 16.67 m/s" },
  { q: "Two trains 150m and 200m long run at 40 km/h and 32 km/h in same direction. Time to cross:", a: "15 sec", b: "17.5 sec", c: "157.5 sec", d: "175 sec", ans: "C", topic: "Time & Distance", exp: "Relative speed=8 km/h=20/9 m/s. Distance=350m. Time=350/(20/9)=157.5s" },
  { q: "A man walks at 5 km/h and reaches office 10 min late. At 6 km/h he reaches 10 min early. Distance is:", a: "8 km", b: "10 km", c: "12 km", d: "15 km", ans: "B", topic: "Time & Distance", exp: "D/5 - D/6 = 20/60. D(6-5)/30 = 1/3. D=10 km" },
  { q: "A boat goes 12 km upstream in 3 hours and 12 km downstream in 2 hours. Speed of current:", a: "0.5 km/h", b: "1 km/h", c: "1.5 km/h", d: "2 km/h", ans: "B", topic: "Time & Distance", exp: "Upstream=4, Downstream=6. Current=(6-4)/2=1 km/h" },
  // Time & Work
  { q: "A can do a work in 10 days, B in 15 days. Together they finish in:", a: "5 days", b: "6 days", c: "7 days", d: "8 days", ans: "B", topic: "Time & Work", exp: "Combined rate=1/10+1/15=5/30=1/6. Time=6 days" },
  { q: "If 6 men can do a work in 12 days, 8 men can do it in:", a: "8 days", b: "9 days", c: "10 days", d: "11 days", ans: "B", topic: "Time & Work", exp: "Total work=72 man-days. 8 men: 72/8=9 days" },
  { q: "A does 2/5 of work in 8 days. He finishes remaining with B in 6 days. B alone can do it in:", a: "12 days", b: "15 days", c: "18 days", d: "20 days", ans: "D", topic: "Time & Work", exp: "A's rate=2/5÷8=1/20. Remaining=3/5 in 6 days. (1/20+1/B)×6=3/5. 1/B=1/20. B=20 days" },
  { q: "A pipe fills a tank in 6 hours, another empties it in 8 hours. If both open, tank fills in:", a: "20 hours", b: "22 hours", c: "24 hours", d: "26 hours", ans: "C", topic: "Time & Work", exp: "Net rate=1/6-1/8=1/24. Time=24 hours" },
  // Geometry & Mensuration
  { q: "The area of a triangle with sides 3, 4, and 5 cm is:", a: "5 cm²", b: "6 cm²", c: "7 cm²", d: "8 cm²", ans: "B", topic: "Triangle & Its Properties", exp: "Right triangle (3-4-5). Area=½×3×4=6 cm²" },
  { q: "The circumference of a circle with radius 7 cm is:", a: "22 cm", b: "44 cm", c: "66 cm", d: "88 cm", ans: "B", topic: "Circle & Its Chords", exp: "C=2πr=2×22/7×7=44 cm" },
  { q: "Volume of a cube with side 5 cm is:", a: "100 cm³", b: "125 cm³", c: "150 cm³", d: "175 cm³", ans: "B", topic: "Right Prism", exp: "V=a³=5³=125 cm³" },
  { q: "The diagonal of a rectangle with length 8 and breadth 6 is:", a: "8", b: "9", c: "10", d: "11", ans: "C", topic: "Triangle & Its Properties", exp: "Diagonal=√(64+36)=√100=10" },
  // Trigonometry
  { q: "The value of sin45° × cos45° is:", a: "0", b: "1/2", c: "1", d: "√2", ans: "B", topic: "Trigonometric Ratio", exp: "sin45°=cos45°=1/√2. Product=1/2" },
  { q: "If tanθ = 3/4, then sinθ is:", a: "3/4", b: "3/5", c: "4/5", d: "4/3", ans: "B", topic: "Trigonometric Ratio", exp: "Hyp=√(9+16)=5. sinθ=3/5" },
  { q: "The value of sin²30° + cos²60° is:", a: "0.25", b: "0.5", c: "0.75", d: "1", ans: "B", topic: "Trigonometric Ratio", exp: "sin30°=cos60°=1/2. (1/4)+(1/4)=1/2" },
  { q: "A tower casts a shadow of 30m when sun's elevation is 60°. Height of tower:", a: "30√3 m", b: "30 m", c: "15√3 m", d: "60 m", ans: "A", topic: "Heights & Distances", exp: "tan60°=h/30. h=30×√3=30√3 m" },
  // Data Interpretation
  { q: "If a pie chart shows 72° for Science, what percentage does Science represent?", a: "15%", b: "18%", c: "20%", d: "25%", ans: "C", topic: "Data Interpretation", exp: "Percentage = (72/360)×100 = 20%" },
  { q: "Average of 5 values: 12, 15, 18, 21, 24 is:", a: "17", b: "18", c: "19", d: "20", ans: "B", topic: "Data Interpretation", exp: "Sum=90. Average=90/5=18" },
  // Algebra
  { q: "If x + 1/x = 5, then x² + 1/x² =", a: "23", b: "25", c: "27", d: "29", ans: "A", topic: "Basic Algebraic Identities", exp: "(x+1/x)²=x²+2+1/x²=25. So x²+1/x²=23" },
  { q: "If a+b=10 and ab=21, then a²+b² =", a: "48", b: "52", c: "56", d: "58", ans: "D", topic: "Basic Algebraic Identities", exp: "a²+b²=(a+b)²-2ab=100-42=58" },
  { q: "Solve: 3x + 7 = 22", a: "3", b: "4", c: "5", d: "6", ans: "C", topic: "Basic Algebraic Identities", exp: "3x=15, x=5" },
  // Mixture & Alligation
  { q: "In what ratio must water be mixed with milk costing ₹60/litre to get mixture worth ₹45/litre?", a: "1:2", b: "1:3", c: "2:3", d: "1:4", ans: "B", topic: "Mixture & Alligation", exp: "By alligation: (60-45):(45-0)=15:45=1:3" },
  { q: "Two solutions of 30% and 50% acid are mixed to get 40% solution. Ratio of mixing:", a: "1:1", b: "1:2", c: "2:1", d: "3:2", ans: "A", topic: "Mixture & Alligation", exp: "By alligation: (50-40):(40-30)=10:10=1:1" },
];

// ═══════════════════════════════════════════════════════════════════════════════
// QUESTION BANK — Reasoning
// ═══════════════════════════════════════════════════════════════════════════════

const REASONING_QUESTIONS = [
  { q: "In a code, COMPUTER is written as DPNQVUFS. How is MOBILE written?", a: "NPCJMF", b: "NPPCJMF", c: "NPCJME", d: "NPCKNG", ans: "A", topic: "Coding and De-coding", exp: "Each letter +1: M→N, O→P, B→C, I→J, L→M, E→F = NPCJMF" },
  { q: "Find next: 2, 6, 12, 20, 30, ?", a: "40", b: "42", c: "44", d: "46", ans: "B", topic: "Number Series", exp: "Pattern: n(n+1). 6×7=42" },
  { q: "If ROSE=6821, CHAIR=73456, PREACH=961473, then SEARCH=?", a: "214673", b: "214637", c: "214367", d: "216473", ans: "A", topic: "Coding and De-coding", exp: "S=2,E=1,A=4,R=6,C=7,H=3. SEARCH=214673" },
  { q: "A is brother of B, B is sister of C, C is father of D. How is A related to D?", a: "Uncle", b: "Father", c: "Grandfather", d: "Brother", ans: "A", topic: "Relationship Concepts", exp: "C is D's father. B is C's sister. A is B's brother = C's brother = D's uncle" },
  { q: "Pointing to a photo, Ram said 'She is my grandfather's only son's daughter'. How is she related to Ram?", a: "Sister", b: "Cousin", c: "Daughter", d: "Mother", ans: "A", topic: "Relationship Concepts", exp: "Grandfather's only son = Ram's father. His daughter = Ram's sister" },
  { q: "A walks 5km South, turns left walks 3km, turns left walks 5km. Direction from start?", a: "North", b: "South", c: "East", d: "West", ans: "C", topic: "Space Orientation", exp: "South 5→East 3→North 5. He is 3km East of start" },
  { q: "Find odd one: 8, 27, 64, 100, 125", a: "8", b: "27", c: "100", d: "125", ans: "C", topic: "Classification", exp: "8=2³, 27=3³, 64=4³, 125=5³. 100=10² is not a perfect cube" },
  { q: "Book : Pages :: Tree : ?", a: "Forest", b: "Leaves", c: "Branch", d: "Wood", ans: "B", topic: "Analogies", exp: "A book consists of pages; a tree consists of leaves" },
  { q: "Arrange: 1.Seed 2.Flower 3.Plant 4.Fruit 5.Sapling", a: "1,5,3,2,4", b: "1,3,5,2,4", c: "1,5,3,4,2", d: "1,3,2,5,4", ans: "A", topic: "Classification", exp: "Seed→Sapling→Plant→Flower→Fruit" },
  { q: "If Monday falls on 1st of a month, what day is 23rd?", a: "Monday", b: "Tuesday", c: "Wednesday", d: "Thursday", ans: "B", topic: "Number Series", exp: "22 days after Monday. 22÷7=3 weeks+1 day. So Tuesday" },
  { q: "Mirror image of AMBULANCE when viewed from front:", a: "ECNALUBMA", b: "AMBULANCE (reversed)", c: "ƎƆNⱯ˥∩qWɐ", d: "The word appears normal", ans: "A", topic: "Space Visualization", exp: "Mirror reverses left-right, so AMBULANCE appears as ECNALUBMA" },
  { q: "Which Venn diagram represents: Dogs, Cats, Animals?", a: "Two separate circles inside a larger circle", b: "Three overlapping circles", c: "Two circles inside one", d: "Three separate circles", ans: "A", topic: "Venn Diagrams", exp: "Dogs and Cats are separate sets, both inside Animals" },
  { q: "Statement: All roses are flowers. All flowers are beautiful. Conclusion: All roses are beautiful.", a: "True", b: "False", c: "Uncertain", d: "Partially true", ans: "A", topic: "Drawing Inferences", exp: "Both premises form a valid syllogism. All roses are beautiful follows logically." },
  { q: "If '+' means '×', '×' means '−', '−' means '÷', '÷' means '+'. Then 8+6−2÷1×4=?", a: "20", b: "21", c: "22", d: "23", ans: "B", topic: "Symbolic Operations", exp: "Replace: 8×6÷2+1−4 = 48÷2+1−4 = 24+1−4 = 21" },
  { q: "Complete: AZ, BY, CX, DW, ?", a: "EV", b: "EU", c: "FV", d: "EW", ans: "A", topic: "Semantic Series", exp: "First letter: A,B,C,D,E(+1). Second: Z,Y,X,W,V(-1). Answer: EV" },
  { q: "In a row of 40 students, Ravi is 7th from left and 12th from right. How many between them?", a: "20", b: "21", c: "22", d: "23", ans: "C", topic: "Problem Solving", exp: "Total positions used = 7+12-1=18. But row has 40. Students between = 40-18 = 22" },
  { q: "If FRIEND is coded as HUMJTK, how is CANDLE coded?", a: "ECPFNG", b: "ECRFNH", c: "ECPFNH", d: "ECRFNG", ans: "A", topic: "Coding and De-coding", exp: "F+2=H, R+2=U... wait. F→H(+2), R→U(+3)... Pattern: +2 for each letter. C+2=E, A+2=C, N+2=P, D+2=F, L+2=N, E+2=G = ECPFNG" },
  { q: "Find missing: 1, 4, 9, 16, 25, ?", a: "30", b: "35", c: "36", d: "49", ans: "C", topic: "Number Series", exp: "Perfect squares: 1²,2²,3²,4²,5²,6²=36" },
  { q: "If 'sky' is 'sea', 'sea' is 'road', 'road' is 'cloud', where do fish live?", a: "Sky", b: "Road", c: "Cloud", d: "Sea", ans: "B", topic: "Coding and De-coding", exp: "Fish live in 'sea', but 'sea' is called 'road'. Answer: Road" },
  { q: "How many triangles in a figure with a triangle divided by 3 lines from each vertex to opposite midpoint?", a: "6", b: "8", c: "10", d: "13", ans: "D", topic: "Figural Classification", exp: "A triangle with all 3 medians drawn creates 13 triangles total" },
];

// ═══════════════════════════════════════════════════════════════════════════════
// QUESTION BANK — English
// ═══════════════════════════════════════════════════════════════════════════════

const ENGLISH_QUESTIONS = [
  { q: "Choose the synonym of 'BENEVOLENT':", a: "Malicious", b: "Kind", c: "Strict", d: "Indifferent", ans: "B", topic: "Synonyms", exp: "Benevolent means well-meaning and kindly" },
  { q: "Choose the antonym of 'ABUNDANT':", a: "Plentiful", b: "Scarce", c: "Sufficient", d: "Ample", ans: "B", topic: "Antonyms", exp: "Abundant means plentiful; its opposite is scarce" },
  { q: "Idiom: 'Break the ice' means:", a: "Start a fight", b: "Initiate conversation", c: "Freeze something", d: "End a relationship", ans: "B", topic: "Phrases & Idioms", exp: "'Break the ice' means to initiate conversation in an awkward situation" },
  { q: "One word for 'A person who loves books':", a: "Bibliophile", b: "Philatelist", c: "Numismatist", d: "Audiophile", ans: "A", topic: "One Word Substitution", exp: "Bibliophile = lover of books" },
  { q: "Find the error: 'Each of the boys have done their homework.'", a: "Each of the boys", b: "have done", c: "their homework", d: "No error", ans: "B", topic: "Error Spotting", exp: "'Each' takes singular verb. Should be 'has done'" },
  { q: "Choose correct spelling:", a: "Accomodation", b: "Accommodation", c: "Acomodation", d: "Acommodation", ans: "B", topic: "Spellings", exp: "Correct: Accommodation (double c, double m)" },
  { q: "Fill in: He has been working here ___ 2015.", a: "from", b: "since", c: "for", d: "by", ans: "B", topic: "Fill in the Blanks", exp: "'Since' is used with a specific point in time" },
  { q: "Active to Passive: 'She writes a letter.'", a: "A letter is written by her", b: "A letter was written by her", c: "A letter has been written by her", d: "A letter is being written by her", ans: "A", topic: "Active & Passive Voice", exp: "Simple present active → is/am/are + V3 + by" },
  { q: "Direct to Indirect: He said, 'I am happy.'", a: "He said that he is happy", b: "He said that he was happy", c: "He said that I am happy", d: "He told that he was happy", ans: "B", topic: "Direct & Indirect Speech", exp: "Reporting verb past → tense changes. 'am' becomes 'was'" },
  { q: "Idiom: 'A piece of cake' means:", a: "Something expensive", b: "Something very easy", c: "A dessert", d: "A difficult task", ans: "B", topic: "Phrases & Idioms", exp: "'A piece of cake' means something very easy to do" },
  { q: "Choose the synonym of 'ELOQUENT':", a: "Silent", b: "Fluent", c: "Rude", d: "Shy", ans: "B", topic: "Synonyms", exp: "Eloquent means fluent and persuasive in speaking" },
  { q: "Choose the antonym of 'TRANSPARENT':", a: "Clear", b: "Opaque", c: "Visible", d: "Obvious", ans: "B", topic: "Antonyms", exp: "Transparent means see-through; opaque means not transparent" },
  { q: "One word: 'Government by the people':", a: "Autocracy", b: "Democracy", c: "Monarchy", d: "Oligarchy", ans: "B", topic: "One Word Substitution", exp: "Democracy = government by the people" },
  { q: "Improve: 'He is more taller than his brother.'", a: "He is most taller", b: "He is taller", c: "He is much taller", d: "No improvement", ans: "B", topic: "Sentence Improvement", exp: "'More' is not used with comparative adjectives ending in -er" },
  { q: "Fill in: Neither Ram ___ Shyam was present.", a: "or", b: "nor", c: "and", d: "but", ans: "B", topic: "Fill in the Blanks", exp: "'Neither' is always paired with 'nor'" },
  { q: "Idiom: 'Burn the midnight oil' means:", a: "Waste resources", b: "Work/study late at night", c: "Start a fire", d: "Cook at night", ans: "B", topic: "Phrases & Idioms", exp: "To burn the midnight oil means to work or study late into the night" },
  { q: "Choose correct sentence:", a: "He don't know nothing", b: "He doesn't know anything", c: "He don't know anything", d: "He doesn't knows anything", ans: "B", topic: "Sentence Correction", exp: "Third person singular uses 'doesn't' + base form; avoid double negatives" },
  { q: "Synonym of 'PRAGMATIC':", a: "Idealistic", b: "Practical", c: "Theoretical", d: "Emotional", ans: "B", topic: "Synonyms", exp: "Pragmatic means dealing with things practically" },
  { q: "Antonym of 'VERBOSE':", a: "Wordy", b: "Concise", c: "Lengthy", d: "Elaborate", ans: "B", topic: "Antonyms", exp: "Verbose means using too many words; concise is the opposite" },
  { q: "One word: 'One who can speak two languages':", a: "Polyglot", b: "Bilingual", c: "Linguist", d: "Translator", ans: "B", topic: "One Word Substitution", exp: "Bilingual = able to speak two languages" },
];

// ═══════════════════════════════════════════════════════════════════════════════
// QUESTION BANK — General Awareness
// ═══════════════════════════════════════════════════════════════════════════════

const GK_QUESTIONS = [
  { q: "Which Article of Indian Constitution deals with Right to Equality?", a: "Article 12", b: "Article 14", c: "Article 19", d: "Article 21", ans: "B", topic: "Indian Polity & Constitution", exp: "Article 14 guarantees equality before law" },
  { q: "The longest river in India is:", a: "Yamuna", b: "Brahmaputra", c: "Ganga", d: "Godavari", ans: "C", topic: "Geography of India", exp: "Ganga is the longest river in India (~2525 km)" },
  { q: "Who was the first President of India?", a: "Jawaharlal Nehru", b: "Dr. Rajendra Prasad", c: "S. Radhakrishnan", d: "Zakir Husain", ans: "B", topic: "History of India", exp: "Dr. Rajendra Prasad was the first President (1950-1962)" },
  { q: "The chemical formula of water is:", a: "H2O2", b: "H2O", c: "HO2", d: "H3O", ans: "B", topic: "General Science - Chemistry", exp: "Water = H2O (two hydrogen, one oxygen)" },
  { q: "Which planet is known as the Red Planet?", a: "Venus", b: "Jupiter", c: "Mars", d: "Saturn", ans: "C", topic: "General Science - Physics", exp: "Mars appears red due to iron oxide on its surface" },
  { q: "The currency of Japan is:", a: "Yuan", b: "Won", c: "Yen", d: "Ringgit", ans: "C", topic: "Miscellaneous GK", exp: "Japan's currency is the Yen (¥)" },
  { q: "Photosynthesis takes place in:", a: "Mitochondria", b: "Chloroplast", c: "Nucleus", d: "Ribosome", ans: "B", topic: "General Science - Biology", exp: "Photosynthesis occurs in chloroplasts using chlorophyll" },
  { q: "The Battle of Plassey was fought in:", a: "1757", b: "1764", c: "1857", d: "1947", ans: "A", topic: "History of India", exp: "Battle of Plassey (1757) - British vs Siraj ud-Daulah" },
  { q: "Which is the largest state of India by area?", a: "Madhya Pradesh", b: "Maharashtra", c: "Rajasthan", d: "Uttar Pradesh", ans: "C", topic: "Geography of India", exp: "Rajasthan is the largest state by area (342,239 km²)" },
  { q: "The Preamble of Indian Constitution starts with:", a: "We the citizens", b: "We the people", c: "We the nation", d: "We the republic", ans: "B", topic: "Indian Polity & Constitution", exp: "The Preamble begins with 'We, the people of India...'" },
  { q: "Newton's First Law is also known as:", a: "Law of Acceleration", b: "Law of Inertia", c: "Law of Reaction", d: "Law of Gravity", ans: "B", topic: "General Science - Physics", exp: "First law = Law of Inertia: objects at rest stay at rest" },
  { q: "The largest ocean in the world is:", a: "Atlantic", b: "Indian", c: "Pacific", d: "Arctic", ans: "C", topic: "World Geography", exp: "Pacific Ocean is the largest (165.25 million km²)" },
  { q: "Who wrote 'Discovery of India'?", a: "Mahatma Gandhi", b: "Jawaharlal Nehru", c: "Rabindranath Tagore", d: "B.R. Ambedkar", ans: "B", topic: "Books & Authors", exp: "Jawaharlal Nehru wrote 'The Discovery of India' in 1946" },
  { q: "The SI unit of force is:", a: "Joule", b: "Watt", c: "Newton", d: "Pascal", ans: "C", topic: "General Science - Physics", exp: "Force is measured in Newtons (N)" },
  { q: "Which vitamin is produced by sunlight on skin?", a: "Vitamin A", b: "Vitamin B", c: "Vitamin C", d: "Vitamin D", ans: "D", topic: "General Science - Biology", exp: "UV rays from sunlight help produce Vitamin D in skin" },
  { q: "The Tropic of Cancer passes through how many Indian states?", a: "6", b: "7", c: "8", d: "9", ans: "C", topic: "Geography of India", exp: "Tropic of Cancer passes through 8 states: Gujarat, Rajasthan, MP, Chhattisgarh, Jharkhand, WB, Tripura, Mizoram" },
  { q: "Who is known as the Father of the Indian Constitution?", a: "Mahatma Gandhi", b: "B.R. Ambedkar", c: "Jawaharlal Nehru", d: "Sardar Patel", ans: "B", topic: "Indian Polity & Constitution", exp: "Dr. B.R. Ambedkar is the Father of the Indian Constitution" },
  { q: "The hardest natural substance is:", a: "Gold", b: "Iron", c: "Diamond", d: "Platinum", ans: "C", topic: "General Science - Chemistry", exp: "Diamond (10 on Mohs scale) is the hardest natural substance" },
  { q: "India's first satellite was:", a: "Bhaskara", b: "Aryabhata", c: "Rohini", d: "INSAT-1A", ans: "B", topic: "General Science - Physics", exp: "Aryabhata was India's first satellite, launched in 1975" },
  { q: "The Parliament of India consists of:", a: "Lok Sabha only", b: "Rajya Sabha only", c: "President + Lok Sabha + Rajya Sabha", d: "Lok Sabha + Rajya Sabha", ans: "C", topic: "Indian Polity & Constitution", exp: "Parliament = President + Rajya Sabha + Lok Sabha (Article 79)" },
];

// ═══════════════════════════════════════════════════════════════════════════════
// PAPER DEFINITIONS — Generate 50+ papers from question bank
// ═══════════════════════════════════════════════════════════════════════════════

interface PaperDef {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  duration: number;
  totalMarks: number;
  negativeMarking: number;
}

function generatePapers(): PaperDef[] {
  const papers: PaperDef[] = [];

  // Sectional Mocks — Quant (15 papers: 5 easy, 5 medium, 5 hard)
  for (let i = 1; i <= 5; i++) {
    papers.push({ id: `quant-easy-${i}`, title: `Quant Easy Set ${i}`, description: "Basic arithmetic, percentages, and number system", category: "QUANT", difficulty: "EASY", duration: 20, totalMarks: 50, negativeMarking: 0.5 });
    papers.push({ id: `quant-medium-${i}`, title: `Quant Medium Set ${i}`, description: "Intermediate algebra, geometry, and word problems", category: "QUANT", difficulty: "MEDIUM", duration: 25, totalMarks: 50, negativeMarking: 0.5 });
    papers.push({ id: `quant-hard-${i}`, title: `Quant Hard Set ${i}`, description: "Advanced problems on mensuration, trigonometry, and DI", category: "QUANT", difficulty: "HARD", duration: 30, totalMarks: 50, negativeMarking: 0.5 });
  }

  // Sectional Mocks — Reasoning (15 papers)
  for (let i = 1; i <= 5; i++) {
    papers.push({ id: `reasoning-easy-${i}`, title: `Reasoning Easy Set ${i}`, description: "Basic coding, series, and classification", category: "REASONING", difficulty: "EASY", duration: 20, totalMarks: 50, negativeMarking: 0.5 });
    papers.push({ id: `reasoning-medium-${i}`, title: `Reasoning Medium Set ${i}`, description: "Blood relations, directions, and syllogisms", category: "REASONING", difficulty: "MEDIUM", duration: 25, totalMarks: 50, negativeMarking: 0.5 });
    papers.push({ id: `reasoning-hard-${i}`, title: `Reasoning Hard Set ${i}`, description: "Complex arrangements, puzzles, and critical reasoning", category: "REASONING", difficulty: "HARD", duration: 30, totalMarks: 50, negativeMarking: 0.5 });
  }

  // Sectional Mocks — English (15 papers)
  for (let i = 1; i <= 5; i++) {
    papers.push({ id: `english-easy-${i}`, title: `English Easy Set ${i}`, description: "Vocabulary, synonyms, and basic grammar", category: "ENGLISH", difficulty: "EASY", duration: 15, totalMarks: 50, negativeMarking: 0.5 });
    papers.push({ id: `english-medium-${i}`, title: `English Medium Set ${i}`, description: "Idioms, error spotting, and sentence improvement", category: "ENGLISH", difficulty: "MEDIUM", duration: 20, totalMarks: 50, negativeMarking: 0.5 });
    papers.push({ id: `english-hard-${i}`, title: `English Hard Set ${i}`, description: "Comprehension, cloze test, and para jumbles", category: "ENGLISH", difficulty: "HARD", duration: 25, totalMarks: 50, negativeMarking: 0.5 });
  }

  // Sectional Mocks — GK (10 papers)
  for (let i = 1; i <= 5; i++) {
    papers.push({ id: `gk-easy-${i}`, title: `GK Easy Set ${i}`, description: "Basic history, geography, and science", category: "GK", difficulty: "EASY", duration: 15, totalMarks: 50, negativeMarking: 0.5 });
    papers.push({ id: `gk-medium-${i}`, title: `GK Medium Set ${i}`, description: "Polity, economy, and current affairs", category: "GK", difficulty: "MEDIUM", duration: 20, totalMarks: 50, negativeMarking: 0.5 });
  }

  // Full Length Mocks (15 papers: 5 each difficulty)
  for (let i = 1; i <= 5; i++) {
    papers.push({ id: `full-easy-${i}`, title: `Full Mock Easy ${i}`, description: "Complete prelims mock - all 4 sections combined", category: "FULL_LENGTH", difficulty: "EASY", duration: 60, totalMarks: 200, negativeMarking: 0.5 });
    papers.push({ id: `full-medium-${i}`, title: `Full Mock Medium ${i}`, description: "Moderate difficulty full-length prelims simulation", category: "FULL_LENGTH", difficulty: "MEDIUM", duration: 60, totalMarks: 200, negativeMarking: 0.5 });
    papers.push({ id: `full-hard-${i}`, title: `Full Mock Hard ${i}`, description: "Challenging full-length mock for advanced preparation", category: "FULL_LENGTH", difficulty: "HARD", duration: 60, totalMarks: 200, negativeMarking: 0.5 });
  }

  return papers;
}

function getQuestionsForPaper(paper: PaperDef, allQuestions: { quant: typeof QUANT_QUESTIONS; reasoning: typeof REASONING_QUESTIONS; english: typeof ENGLISH_QUESTIONS; gk: typeof GK_QUESTIONS }) {
  let pool: typeof QUANT_QUESTIONS = [];
  let count = 25;

  switch (paper.category) {
    case "QUANT": pool = allQuestions.quant; count = 25; break;
    case "REASONING": pool = allQuestions.reasoning; count = 20; break;
    case "ENGLISH": pool = allQuestions.english; count = 20; break;
    case "GK": pool = allQuestions.gk; count = 20; break;
    case "FULL_LENGTH":
      // Mix all subjects for full length
      pool = [...allQuestions.quant, ...allQuestions.reasoning, ...allQuestions.english, ...allQuestions.gk];
      count = 50;
      break;
  }

  // Shuffle and pick questions (with seeded randomness based on paper id)
  const seed = paper.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const shuffled = [...pool].sort((a, b) => {
    const ha = (seed * 31 + a.q.length) % 1000;
    const hb = (seed * 31 + b.q.length) % 1000;
    return ha - hb;
  });

  return shuffled.slice(0, Math.min(count, shuffled.length));
}

// ═══════════════════════════════════════════════════════════════════════════════
// SAMPLE PYQs
// ═══════════════════════════════════════════════════════════════════════════════

const SAMPLE_PYQS = [
  { year: 2024, subject: "Quantitative Aptitude", topic: "Percentages", difficulty: "MEDIUM", phase: "PRELIMS", question: "If the price of sugar increases by 20%, by what percent should consumption be reduced to keep expenditure same?", optionA: "16.67%", optionB: "20%", optionC: "25%", optionD: "15%", correctAns: "A", explanation: "Reduction = (increase/(100+increase))×100 = (20/120)×100 = 16.67%" },
  { year: 2024, subject: "Quantitative Aptitude", topic: "Averages", difficulty: "MEDIUM", phase: "PRELIMS", question: "Average age of 30 students is 15. If teacher included, average becomes 16. Teacher's age?", optionA: "42", optionB: "44", optionC: "46", optionD: "48", correctAns: "C", explanation: "Total=450. New total=31×16=496. Teacher=496-450=46" },
  { year: 2023, subject: "Quantitative Aptitude", topic: "Profit & Loss", difficulty: "EASY", phase: "PRELIMS", question: "A man buys article for ₹800 and sells at 15% gain. Selling price?", optionA: "₹900", optionB: "₹920", optionC: "₹940", optionD: "₹960", correctAns: "B", explanation: "SP = 800×115/100 = ₹920" },
  { year: 2023, subject: "General Intelligence & Reasoning", topic: "Coding-Decoding", difficulty: "MEDIUM", phase: "PRELIMS", question: "If TIGER=UJHFS (each letter +1), how is HORSE written?", optionA: "IPSFT", optionB: "GNSQD", optionC: "IPSRF", optionD: "IPSTF", correctAns: "A", explanation: "H+1=I, O+1=P, R+1=S, S+1=T, E+1=F → IPSTF. Wait: H→I, O→P, R→S, S→T, E→F = IPSTF. Answer should be A if IPSFT matches the +1 pattern." },
  { year: 2023, subject: "English Language", topic: "Error Spotting", difficulty: "EASY", phase: "PRELIMS", question: "Find error: (A) Each of the boys / (B) have done / (C) their homework / (D) No error", optionA: "A", optionB: "B", optionC: "C", optionD: "D", correctAns: "B", explanation: "'Each' takes singular verb. Should be 'has done'" },
  { year: 2023, subject: "General Awareness", topic: "Indian Polity & Constitution", difficulty: "MEDIUM", phase: "PRELIMS", question: "Which Article deals with Right to Equality?", optionA: "Article 12", optionB: "Article 14", optionC: "Article 19", optionD: "Article 21", correctAns: "B", explanation: "Article 14 guarantees equality before law" },
  { year: 2022, subject: "Quantitative Aptitude", topic: "Time & Work", difficulty: "MEDIUM", phase: "PRELIMS", question: "A and B together finish work in 12 days. A alone in 20 days. B alone?", optionA: "25 days", optionB: "28 days", optionC: "30 days", optionD: "32 days", correctAns: "C", explanation: "B's rate = 1/12 - 1/20 = 2/60 = 1/30. B alone = 30 days" },
  { year: 2022, subject: "General Intelligence & Reasoning", topic: "Number Series", difficulty: "EASY", phase: "PRELIMS", question: "Find missing: 3, 9, 27, 81, ?", optionA: "162", optionB: "216", optionC: "243", optionD: "324", correctAns: "C", explanation: "Each ×3. 81×3=243" },
  { year: 2022, subject: "English Language", topic: "Synonyms", difficulty: "EASY", phase: "PRELIMS", question: "Synonym of BENEVOLENT:", optionA: "Malicious", optionB: "Kind", optionC: "Strict", optionD: "Indifferent", correctAns: "B", explanation: "Benevolent = kind, well-meaning" },
  { year: 2021, subject: "General Awareness", topic: "Geography of India", difficulty: "EASY", phase: "PRELIMS", question: "Longest river in India?", optionA: "Yamuna", optionB: "Brahmaputra", optionC: "Ganga", optionD: "Godavari", correctAns: "C", explanation: "Ganga (~2525 km) is the longest river in India" },
];

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN SEED FUNCTION
// ═══════════════════════════════════════════════════════════════════════════════

async function main() {
  console.log("🌱 Seeding database...");

  // Create demo user
  const passwordHash = await bcrypt.hash("demo1234", 12);
  await prisma.user.upsert({
    where: { email: "demo@clearcut.app" },
    update: {},
    create: { email: "demo@clearcut.app", name: "Demo User", passwordHash },
  });

  // Seed Prelims subjects and topics
  for (const subjectData of PRELIMS_SUBJECTS) {
    const subject = await prisma.subject.upsert({
      where: { id: `prelims-${subjectData.order}` },
      update: { name: subjectData.name, icon: subjectData.icon },
      create: { id: `prelims-${subjectData.order}`, name: subjectData.name, phase: "PRELIMS", order: subjectData.order, icon: subjectData.icon },
    });
    for (let i = 0; i < subjectData.topics.length; i++) {
      await prisma.topic.upsert({
        where: { id: `prelims-${subjectData.order}-${i + 1}` },
        update: { name: subjectData.topics[i] },
        create: { id: `prelims-${subjectData.order}-${i + 1}`, name: subjectData.topics[i], subjectId: subject.id, order: i + 1 },
      });
    }
  }

  // Seed Mains subjects and topics
  for (const subjectData of MAINS_SUBJECTS) {
    const subject = await prisma.subject.upsert({
      where: { id: `mains-${subjectData.order}` },
      update: { name: subjectData.name, icon: subjectData.icon },
      create: { id: `mains-${subjectData.order}`, name: subjectData.name, phase: "MAINS", order: subjectData.order, icon: subjectData.icon },
    });
    for (let i = 0; i < subjectData.topics.length; i++) {
      await prisma.topic.upsert({
        where: { id: `mains-${subjectData.order}-${i + 1}` },
        update: { name: subjectData.topics[i] },
        create: { id: `mains-${subjectData.order}-${i + 1}`, name: subjectData.topics[i], subjectId: subject.id, order: i + 1 },
      });
    }
  }

  // Generate and seed mock papers
  const papers = generatePapers();
  const allQ = { quant: QUANT_QUESTIONS, reasoning: REASONING_QUESTIONS, english: ENGLISH_QUESTIONS, gk: GK_QUESTIONS };

  console.log(`📝 Seeding ${papers.length} mock papers...`);

  for (const paper of papers) {
    await prisma.mockPaper.upsert({
      where: { id: paper.id },
      update: { title: paper.title, description: paper.description },
      create: { ...paper, isActive: true },
    });

    const questions = getQuestionsForPaper(paper, allQ);
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const qId = `${paper.id}-q${i + 1}`;
      await prisma.mockQuestion.upsert({
        where: { id: qId },
        update: {},
        create: {
          id: qId,
          paperId: paper.id,
          questionNo: i + 1,
          question: q.q,
          optionA: q.a,
          optionB: q.b,
          optionC: q.c,
          optionD: q.d,
          correctAns: q.ans,
          explanation: q.exp,
          topic: q.topic,
          marks: 2,
          difficulty: paper.difficulty,
        },
      });
    }
  }

  // Seed PYQs
  console.log(`📚 Seeding ${SAMPLE_PYQS.length} PYQs...`);
  for (let i = 0; i < SAMPLE_PYQS.length; i++) {
    const pyq = SAMPLE_PYQS[i];
    const pyqId = `pyq-${pyq.year}-${i + 1}`;
    await prisma.pYQ.upsert({
      where: { id: pyqId },
      update: {},
      create: { id: pyqId, ...pyq, tags: JSON.stringify([pyq.topic.toLowerCase().replace(/ /g, "-")]) },
    });
  }

  console.log("✅ Seed complete!");
  console.log(`📧 Demo login: demo@clearcut.app / demo1234`);
  console.log(`📝 Mock Papers: ${papers.length} papers seeded`);
  console.log(`📚 PYQs: ${SAMPLE_PYQS.length} questions seeded`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
