export const P = {
  name: 'Yash Phapunkar', title: 'Machine Learning Engineer',
  email: 'yashphapunkar.dev@gmail.com', phone: '+91 7987950069', location: 'Indore, India',
  linkedin: 'https://linkedin.com/in/yash-phapunkar-b44aa6214', leetcode: 'https://leetcode.com/u/yashphapunkar',
  summary: 'Drawn to the overlap of artificial intelligence, mathematics, electronics, and Indian classical music. Currently an M.Tech Data Science student at IIITDM Jabalpur, with 2 years of building software in the real world.',
}
export const PILLARS = [
  ['Machine Learning', 'Deep learning, computer vision and image segmentation in PyTorch.'],
  ['Software Engineering', 'Cross-platform apps (Flutter, React Native) shipped to production for clients in four countries.'],
  ['Electronics', 'B.E. in Electronics and Instrumentation, IET DAVV.'],
  ['Hindustani Classical Music', 'Vocalist for 10+ years; music production in DAWs.'],
]
export const EXP = {
  org: 'Qubited Technologies', role: 'Software Engineer', when: '2023 – 2025', where: 'Remote',
  pts: [
    ['End-to-End Client Delivery & Architecture', 'Led end-to-end engineering for multiple international client projects across Spain, Indonesia, Iceland, and the UAE, owning client architecture design, sprint planning, technical execution, and production delivery.'],
    ['AI Feature Integration', 'Integrated AI-driven capabilities into cross-platform mobile applications (Flutter and React Native), connecting client interfaces with inference endpoints and handling asynchronous response pipelines and fallback states.'],
    ['Security, Access Control & Payments', 'Engineered role-based access control (RBAC), user authentication flows, and third-party payment gateway integrations using Firebase Authentication, Cloud Firestore, and secure API workflows.'],
    ['Real-Time Engagement & Cloud Infrastructure', 'Implemented real-time push notifications, cloud media storage, and state synchronization across mobile platforms while debugging and resolving production issues across release cycles.'],
  ],
}
export type Proj = { name: string; where?: string; cat: 'ML' | 'Mobile' | 'Payments'; tags: string[]; pts: string[] }
export const PROJECTS: Proj[] = [
  { name: 'EM-Net: Effective and Morphology-Aware Network for Skin Lesion Segmentation', cat: 'ML', tags: ['Python', 'PyTorch', 'NumPy'], pts: [
    'Reimplemented a U-shaped encoder-decoder with parallel CNN and Vision Transformer branches for binary lesion segmentation on ISIC 2016–2018 and PH2.',
    'Built global attention, morphology-aware and bridge fusion modules, with a cascaded upsampler and skip connections.',
    'Integrated few-shot domain generalization using frozen feature extractors and projection subspaces.',
    'Evaluated segmentation with Dice, IoU, precision and recall.'] },
  { name: 'AI-Enabled University Administrative App', where: 'Spain', cat: 'Mobile', tags: ['Flutter', 'Firebase'], pts: [
    'Led development for Android, iOS and web from a single codebase, with admin, host and student roles.',
    'Integrated AI that auto-generates quiz questions from uploaded documents; delivered test-taking and scoring.'] },
  { name: 'CCAvenue Payment Gateway Integration', where: 'UAE', cat: 'Payments', tags: ['React Native', 'AES encryption'], pts: [
    'Architected and integrated third-party payment gateways with AES encryption, managing security compliance, error recovery, and end-to-end transaction testing across production mobile releases.'] },
]
export const SKILLS: [string, string[]][] = [
  ['AI/ML & Data Science', ['PyTorch', 'NumPy', 'CNNs', 'Vision Transformers', 'Attention Mechanisms', 'RNNs', 'LSTMs', 'Computer Vision', 'Image Segmentation']],
  ['Languages', ['Python', 'C++', 'Dart', 'TypeScript', 'JavaScript']],
  ['Mobile & Software', ['Flutter', 'React Native', 'Node.js', 'React', 'REST APIs', 'Firebase Auth', 'Firestore', 'Cloud Functions', 'Firebase Storage', 'Git']],
  ['Problem Solving', ['Arrays', 'Trees', 'Graphs', 'Linked Lists', '110+ LeetCode problems']],
  ['Electronics & Creative', ['Electronics & Instrumentation', 'Hindustani vocals (10+ yrs)', 'DAWs', 'Premiere Pro', 'After Effects', 'Blender']],
]
export const EDU = [
  { school: 'Indian Institute of Information Technology Design and Manufacturing, Jabalpur', deg: 'M.Tech in Data Science', when: '2026 – Present', where: 'Jabalpur',
    extra: ['Machine Learning', 'Deep Learning', 'Computer Vision', 'Natural Language Processing', 'Data Mining', 'Information Retrieval'] },
  { school: 'Institute of Engineering and Technology, DAVV', deg: 'B.E. in Electronics and Instrumentation', when: '2019 – 2023', where: 'Indore', extra: [] },
]
export const GATE = 'GATE 2026 Computer Science: qualified, AIR 10528 (score 464)'
