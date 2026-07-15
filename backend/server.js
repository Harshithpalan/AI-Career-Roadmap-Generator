const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const users = new Map();
const roadmaps = new Map();
const skillProgress = new Map();

const AI_CAREER_DATA = {
  'Machine Learning Engineer': {
    skills: [
      { name: 'Python', level: 'advanced', priority: 'high', category: 'Programming' },
      { name: 'TensorFlow', level: 'intermediate', priority: 'high', category: 'Frameworks' },
      { name: 'PyTorch', level: 'intermediate', priority: 'high', category: 'Frameworks' },
      { name: 'Scikit-learn', level: 'intermediate', priority: 'high', category: 'Libraries' },
      { name: 'Linear Algebra', level: 'advanced', priority: 'high', category: 'Mathematics' },
      { name: 'Statistics', level: 'advanced', priority: 'high', category: 'Mathematics' },
      { name: 'Deep Learning', level: 'intermediate', priority: 'high', category: 'Specialization' },
      { name: 'NLP', level: 'intermediate', priority: 'medium', category: 'Specialization' },
      { name: 'Computer Vision', level: 'intermediate', priority: 'medium', category: 'Specialization' },
      { name: 'MLOps', level: 'intermediate', priority: 'medium', category: 'DevOps' },
      { name: 'Docker', level: 'intermediate', priority: 'medium', category: 'DevOps' },
      { name: 'AWS/GCP', level: 'intermediate', priority: 'medium', category: 'Cloud' }
    ],
    projects: [
      { name: 'Image Classification System', difficulty: 'intermediate', skills: ['Python', 'TensorFlow', 'Deep Learning'], description: 'Build an image classifier using CNNs' },
      { name: 'Sentiment Analysis API', difficulty: 'intermediate', skills: ['Python', 'NLP', 'PyTorch'], description: 'Create an API for analyzing text sentiment' },
      { name: 'Recommendation Engine', difficulty: 'advanced', skills: ['Python', 'Scikit-learn', 'Deep Learning'], description: 'Build a product recommendation system' },
      { name: 'Time Series Predictor', difficulty: 'advanced', skills: ['Python', 'TensorFlow', 'Statistics'], description: 'Predict stock prices or weather patterns' }
    ],
    certifications: [
      { name: 'Google Cloud Professional ML Engineer', provider: 'Google', difficulty: 'advanced', duration: '3-4 months', cost: '$200' },
      { name: 'AWS Certified Machine Learning Specialty', provider: 'AWS', difficulty: 'advanced', duration: '2-3 months', cost: '$300' },
      { name: 'TensorFlow Developer Certificate', provider: 'Google', difficulty: 'intermediate', duration: '1-2 months', cost: '$100' }
    ],
    timeline: { beginner: '6-12 months', intermediate: '12-18 months', advanced: '18-24 months' }
  },
  'Data Scientist': {
    skills: [
      { name: 'Python', level: 'advanced', priority: 'high', category: 'Programming' },
      { name: 'R', level: 'intermediate', priority: 'medium', category: 'Programming' },
      { name: 'SQL', level: 'advanced', priority: 'high', category: 'Databases' },
      { name: 'Pandas', level: 'advanced', priority: 'high', category: 'Libraries' },
      { name: 'NumPy', level: 'advanced', priority: 'high', category: 'Libraries' },
      { name: 'Statistics', level: 'advanced', priority: 'high', category: 'Mathematics' },
      { name: 'Data Visualization', level: 'intermediate', priority: 'high', category: 'Visualization' },
      { name: 'Tableau', level: 'intermediate', priority: 'medium', category: 'Visualization' },
      { name: 'Machine Learning', level: 'intermediate', priority: 'high', category: 'ML' },
      { name: 'Feature Engineering', level: 'intermediate', priority: 'high', category: 'ML' },
      { name: 'Big Data Tools', level: 'intermediate', priority: 'medium', category: 'Big Data' },
      { name: 'Communication', level: 'advanced', priority: 'high', category: 'Soft Skills' }
    ],
    projects: [
      { name: 'Customer Segmentation Analysis', difficulty: 'intermediate', skills: ['Python', 'Pandas', 'Statistics'], description: 'Segment customers using clustering algorithms' },
      { name: 'A/B Testing Framework', difficulty: 'intermediate', skills: ['Python', 'Statistics', 'SQL'], description: 'Build an A/B testing analysis pipeline' },
      { name: 'Predictive Analytics Dashboard', difficulty: 'advanced', skills: ['Python', 'Tableau', 'Machine Learning'], description: 'Create an interactive analytics dashboard' },
      { name: 'Natural Language Processing Pipeline', difficulty: 'advanced', skills: ['Python', 'NLP', 'Pandas'], description: 'Process and analyze large text datasets' }
    ],
    certifications: [
      { name: 'Google Data Analytics Certificate', provider: 'Google', difficulty: 'beginner', duration: '3-4 months', cost: '$49/month' },
      { name: 'IBM Data Science Professional Certificate', provider: 'IBM', difficulty: 'intermediate', duration: '4-6 months', cost: '$49/month' },
      { name: 'Microsoft Certified: Azure Data Scientist', provider: 'Microsoft', difficulty: 'advanced', duration: '2-3 months', cost: '$165' }
    ],
    timeline: { beginner: '4-8 months', intermediate: '8-14 months', advanced: '14-20 months' }
  },
  'Cloud Architect': {
    skills: [
      { name: 'AWS', level: 'advanced', priority: 'high', category: 'Cloud Platforms' },
      { name: 'Azure', level: 'intermediate', priority: 'high', category: 'Cloud Platforms' },
      { name: 'GCP', level: 'intermediate', priority: 'medium', category: 'Cloud Platforms' },
      { name: 'Terraform', level: 'advanced', priority: 'high', category: 'IaC' },
      { name: 'Docker', level: 'advanced', priority: 'high', category: 'Containers' },
      { name: 'Kubernetes', level: 'intermediate', priority: 'high', category: 'Containers' },
      { name: 'Networking', level: 'advanced', priority: 'high', category: 'Infrastructure' },
      { name: 'Security', level: 'advanced', priority: 'high', category: 'Security' },
      { name: 'CI/CD', level: 'intermediate', priority: 'high', category: 'DevOps' },
      { name: 'Serverless', level: 'intermediate', priority: 'medium', category: 'Cloud Services' },
      { name: 'Microservices', level: 'intermediate', priority: 'high', category: 'Architecture' },
      { name: 'Cost Optimization', level: 'intermediate', priority: 'medium', category: 'Business' }
    ],
    projects: [
      { name: 'Multi-Region Web Application', difficulty: 'advanced', skills: ['AWS', 'Terraform', 'Docker'], description: 'Deploy a highly available web app across regions' },
      { name: 'Kubernetes Cluster Setup', difficulty: 'advanced', skills: ['Kubernetes', 'Docker', 'CI/CD'], description: 'Set up production-grade K8s cluster' },
      { name: 'Serverless Data Pipeline', difficulty: 'intermediate', skills: ['AWS', 'Serverless', 'Security'], description: 'Build an event-driven data processing pipeline' },
      { name: 'Infrastructure as Code Template', difficulty: 'intermediate', skills: ['Terraform', 'AWS', 'Security'], description: 'Create reusable IaC modules' }
    ],
    certifications: [
      { name: 'AWS Solutions Architect Professional', provider: 'AWS', difficulty: 'advanced', duration: '3-4 months', cost: '$300' },
      { name: 'Azure Solutions Architect Expert', provider: 'Microsoft', difficulty: 'advanced', duration: '2-3 months', cost: '$165' },
      { name: 'Google Cloud Professional Cloud Architect', provider: 'Google', difficulty: 'advanced', duration: '2-3 months', cost: '$200' },
      { name: 'HashiCorp Terraform Associate', provider: 'HashiCorp', difficulty: 'intermediate', duration: '1-2 months', cost: '$70' }
    ],
    timeline: { beginner: '8-14 months', intermediate: '14-20 months', advanced: '20-28 months' }
  },
  'Full Stack Developer': {
    skills: [
      { name: 'JavaScript', level: 'advanced', priority: 'high', category: 'Programming' },
      { name: 'React', level: 'advanced', priority: 'high', category: 'Frontend' },
      { name: 'Node.js', level: 'advanced', priority: 'high', category: 'Backend' },
      { name: 'TypeScript', level: 'intermediate', priority: 'high', category: 'Programming' },
      { name: 'HTML/CSS', level: 'advanced', priority: 'high', category: 'Frontend' },
      { name: 'REST APIs', level: 'advanced', priority: 'high', category: 'Backend' },
      { name: 'GraphQL', level: 'intermediate', priority: 'medium', category: 'Backend' },
      { name: 'MongoDB', level: 'intermediate', priority: 'high', category: 'Databases' },
      { name: 'PostgreSQL', level: 'intermediate', priority: 'high', category: 'Databases' },
      { name: 'Git', level: 'advanced', priority: 'high', category: 'Tools' },
      { name: 'Docker', level: 'intermediate', priority: 'medium', category: 'DevOps' },
      { name: 'Testing', level: 'intermediate', priority: 'high', category: 'Quality' }
    ],
    projects: [
      { name: 'E-commerce Platform', difficulty: 'advanced', skills: ['React', 'Node.js', 'MongoDB'], description: 'Build a full-featured online store' },
      { name: 'Real-time Chat Application', difficulty: 'intermediate', skills: ['React', 'Node.js', 'WebSocket'], description: 'Create a messaging app with real-time updates' },
      { name: 'Task Management Dashboard', difficulty: 'intermediate', skills: ['React', 'TypeScript', 'PostgreSQL'], description: 'Build a project management tool' },
      { name: 'Social Media API', difficulty: 'advanced', skills: ['Node.js', 'GraphQL', 'MongoDB'], description: 'Create a backend API for social features' }
    ],
    certifications: [
      { name: 'Meta Front-End Developer Certificate', provider: 'Meta', difficulty: 'intermediate', duration: '3-4 months', cost: '$49/month' },
      { name: 'AWS Certified Developer Associate', provider: 'AWS', difficulty: 'intermediate', duration: '2-3 months', cost: '$150' },
      { name: 'MongoDB Certified Developer', provider: 'MongoDB', difficulty: 'intermediate', duration: '1-2 months', cost: '$150' }
    ],
    timeline: { beginner: '4-8 months', intermediate: '8-14 months', advanced: '14-20 months' }
  },
  'DevOps Engineer': {
    skills: [
      { name: 'Linux', level: 'advanced', priority: 'high', category: 'Operating Systems' },
      { name: 'Docker', level: 'advanced', priority: 'high', category: 'Containers' },
      { name: 'Kubernetes', level: 'advanced', priority: 'high', category: 'Orchestration' },
      { name: 'AWS/Azure/GCP', level: 'advanced', priority: 'high', category: 'Cloud' },
      { name: 'Terraform', level: 'advanced', priority: 'high', category: 'IaC' },
      { name: 'Ansible', level: 'intermediate', priority: 'high', category: 'Configuration' },
      { name: 'Jenkins/GitHub Actions', level: 'advanced', priority: 'high', category: 'CI/CD' },
      { name: 'Monitoring Tools', level: 'intermediate', priority: 'high', category: 'Observability' },
      { name: 'Scripting (Python/Bash)', level: 'advanced', priority: 'high', category: 'Programming' },
      { name: 'Security', level: 'intermediate', priority: 'high', category: 'Security' },
      { name: 'Networking', level: 'intermediate', priority: 'high', category: 'Infrastructure' },
      { name: 'Git', level: 'advanced', priority: 'high', category: 'Tools' }
    ],
    projects: [
      { name: 'CI/CD Pipeline', difficulty: 'intermediate', skills: ['Jenkins', 'Docker', 'Git'], description: 'Build a complete deployment pipeline' },
      { name: 'Kubernetes Cluster Management', difficulty: 'advanced', skills: ['Kubernetes', 'Terraform', 'Monitoring'], description: 'Set up and manage K8s in production' },
      { name: 'Infrastructure Automation', difficulty: 'advanced', skills: ['Ansible', 'Terraform', 'Linux'], description: 'Automate server provisioning and configuration' },
      { name: 'Monitoring Dashboard', difficulty: 'intermediate', skills: ['Monitoring Tools', 'Scripting', 'Linux'], description: 'Create a centralized monitoring solution' }
    ],
    certifications: [
      { name: 'AWS Certified DevOps Engineer Professional', provider: 'AWS', difficulty: 'advanced', duration: '3-4 months', cost: '$300' },
      { name: 'Certified Kubernetes Administrator (CKA)', provider: 'CNCF', difficulty: 'advanced', duration: '2-3 months', cost: '$395' },
      { name: 'Docker Certified Associate', provider: 'Docker', difficulty: 'intermediate', duration: '1-2 months', cost: '$195' }
    ],
    timeline: { beginner: '6-10 months', intermediate: '10-16 months', advanced: '16-24 months' }
  },
  'AI Engineer': {
    skills: [
      { name: 'Python', level: 'advanced', priority: 'high', category: 'Programming' },
      { name: 'LLMs', level: 'intermediate', priority: 'high', category: 'AI' },
      { name: 'Prompt Engineering', level: 'advanced', priority: 'high', category: 'AI' },
      { name: 'RAG', level: 'intermediate', priority: 'high', category: 'AI' },
      { name: 'LangChain', level: 'intermediate', priority: 'high', category: 'Frameworks' },
      { name: 'Vector Databases', level: 'intermediate', priority: 'high', category: 'Databases' },
      { name: 'API Design', level: 'advanced', priority: 'high', category: 'Backend' },
      { name: 'Machine Learning', level: 'intermediate', priority: 'high', category: 'AI' },
      { name: 'Cloud Services', level: 'intermediate', priority: 'high', category: 'Cloud' },
      { name: 'Security', level: 'intermediate', priority: 'medium', category: 'Security' }
    ],
    projects: [
      { name: 'AI Chatbot with RAG', difficulty: 'intermediate', skills: ['Python', 'LangChain', 'Vector Databases'], description: 'Build a context-aware chatbot' },
      { name: 'Document Q&A System', difficulty: 'advanced', skills: ['Python', 'RAG', 'LLMs'], description: 'Create an intelligent document processor' },
      { name: 'AI Content Generator', difficulty: 'intermediate', skills: ['Python', 'Prompt Engineering', 'API Design'], description: 'Build a content generation tool' },
      { name: 'Multi-Agent System', difficulty: 'advanced', skills: ['Python', 'LangChain', 'LLMs'], description: 'Create an AI system with multiple agents' }
    ],
    certifications: [
      { name: 'Google Cloud Generative AI', provider: 'Google', difficulty: 'intermediate', duration: '1-2 months', cost: '$150' },
      { name: 'AWS AI Practitioner', provider: 'AWS', difficulty: 'beginner', duration: '1-2 months', cost: '$100' },
      { name: 'IBM AI Engineering Professional', provider: 'IBM', difficulty: 'intermediate', duration: '3-4 months', cost: '$49/month' }
    ],
    timeline: { beginner: '4-8 months', intermediate: '8-14 months', advanced: '14-20 months' }
  }
};

const CAREER_GOALS = Object.keys(AI_CAREER_DATA);

function generateRoadmap(goal, currentLevel, timeframe) {
  const careerData = AI_CAREER_DATA[goal];
  if (!careerData) return null;

  const prioritySkills = careerData.skills.filter(s => s.priority === 'high');
  const secondarySkills = careerData.skills.filter(s => s.priority === 'medium');

  const phases = [
    {
      name: 'Foundation Building',
      duration: timeframe === 'short' ? '1-2 months' : '2-3 months',
      skills: prioritySkills.slice(0, 3).map(s => s.name),
      milestones: ['Set up development environment', 'Complete beginner courses', 'Build first simple project']
    },
    {
      name: 'Core Skills Development',
      duration: timeframe === 'short' ? '2-3 months' : '3-5 months',
      skills: prioritySkills.slice(3, 6).map(s => s.name),
      milestones: ['Complete intermediate courses', 'Build portfolio project', 'Contribute to open source']
    },
    {
      name: 'Advanced Topics',
      duration: timeframe === 'short' ? '2-3 months' : '3-5 months',
      skills: [...prioritySkills.slice(6).map(s => s.name), ...secondarySkills.slice(0, 2).map(s => s.name)],
      milestones: ['Master advanced concepts', 'Build complex project', 'Start certification prep']
    },
    {
      name: 'Specialization & Portfolio',
      duration: timeframe === 'short' ? '1-2 months' : '2-3 months',
      skills: secondarySkills.slice(2).map(s => s.name),
      milestones: ['Complete certifications', 'Build showcase project', 'Network with professionals']
    }
  ];

  return {
    career: goal,
    currentLevel,
    timeline: careerData.timeline[currentLevel] || careerData.timeline.beginner,
    phases,
    skills: careerData.skills,
    projects: careerData.projects,
    certifications: careerData.certifications
  };
}

app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  const existingUser = Array.from(users.values()).find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ error: 'User already exists' });
  }
  const userId = uuidv4();
  const user = { id: userId, name, email, password, createdAt: new Date().toISOString() };
  users.set(userId, user);
  res.json({ user: { id: userId, name, email }, token: `token_${userId}` });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const user = Array.from(users.values()).find(u => u.email === email);
  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  res.json({ user: { id: user.id, name: user.name, email: user.email }, token: `token_${user.id}` });
});

app.get('/api/goals', (req, res) => {
  res.json({ goals: CAREER_GOALS });
});

app.post('/api/roadmap/generate', (req, res) => {
  const { userId, goal, currentLevel, timeframe } = req.body;
  if (!goal || !currentLevel) {
    return res.status(400).json({ error: 'Goal and current level are required' });
  }
  const roadmap = generateRoadmap(goal, currentLevel, timeframe || 'medium');
  if (!roadmap) {
    return res.status(404).json({ error: 'Career goal not found' });
  }
  const roadmapId = uuidv4();
  const savedRoadmap = { id: roadmapId, userId, ...roadmap, createdAt: new Date().toISOString(), progress: 0 };
  roadmaps.set(roadmapId, savedRoadmap);
  if (!skillProgress.has(userId)) {
    skillProgress.set(userId, new Map());
  }
  roadmap.skills.forEach(skill => {
    skillProgress.get(userId).set(skill.name, { level: 0, status: 'not_started', lastUpdated: new Date().toISOString() });
  });
  res.json({ roadmap: savedRoadmap });
});

app.get('/api/roadmaps/:userId', (req, res) => {
  const { userId } = req.params;
  const userRoadmaps = Array.from(roadmaps.values()).filter(r => r.userId === userId);
  res.json({ roadmaps: userRoadmaps });
});

app.get('/api/roadmap/:roadmapId', (req, res) => {
  const { roadmapId } = req.params;
  const roadmap = roadmaps.get(roadmapId);
  if (!roadmap) {
    return res.status(404).json({ error: 'Roadmap not found' });
  }
  res.json({ roadmap });
});

app.put('/api/roadmap/:roadmapId/progress', (req, res) => {
  const { roadmapId } = req.params;
  const { progress } = req.body;
  const roadmap = roadmaps.get(roadmapId);
  if (!roadmap) {
    return res.status(404).json({ error: 'Roadmap not found' });
  }
  roadmap.progress = progress;
  roadmaps.set(roadmapId, roadmap);
  res.json({ roadmap });
});

app.get('/api/skills/:userId', (req, res) => {
  const { userId } = req.params;
  const userSkills = skillProgress.get(userId);
  if (!userSkills) {
    return res.json({ skills: {} });
  }
  const skillsObj = {};
  userSkills.forEach((value, key) => {
    skillsObj[key] = value;
  });
  res.json({ skills: skillsObj });
});

app.put('/api/skills/:userId/:skillName', (req, res) => {
  const { userId, skillName } = req.params;
  const { level, status } = req.body;
  if (!skillProgress.has(userId)) {
    skillProgress.set(userId, new Map());
  }
  const existing = skillProgress.get(userId).get(skillName) || { level: 0, status: 'not_started' };
  skillProgress.get(userId).set(skillName, {
    level: level !== undefined ? level : existing.level,
    status: status || existing.status,
    lastUpdated: new Date().toISOString()
  });
  res.json({ success: true });
});

app.get('/api/suggestions/:userId', (req, res) => {
  const { userId } = req.params;
  const userRoadmaps = Array.from(roadmaps.values()).filter(r => r.userId === userId);
  if (userRoadmaps.length === 0) {
    return res.json({ projects: [], certifications: [] });
  }
  const latestRoadmap = userRoadmaps[userRoadmaps.length - 1];
  const userSkills = skillProgress.get(userId) || new Map();
  const learnedSkills = Array.from(userSkills.entries())
    .filter(([_, data]) => data.level >= 70)
    .map(([name]) => name);
  const suggestedProjects = latestRoadmap.projects.filter(project =>
    project.skills.some(skill => learnedSkills.includes(skill))
  ).slice(0, 3);
  const suggestedCertifications = latestRoadmap.certifications.filter(cert =>
    cert.difficulty === 'intermediate' || learnedSkills.length > 3
  ).slice(0, 2);
  res.json({ projects: suggestedProjects, certifications: suggestedCertifications });
});

app.get('/api/progress/overview/:userId', (req, res) => {
  const { userId } = req.params;
  const userRoadmaps = Array.from(roadmaps.values()).filter(r => r.userId === userId);
  const userSkills = skillProgress.get(userId) || new Map();
  let totalSkills = 0;
  let completedSkills = 0;
  let inProgressSkills = 0;
  userSkills.forEach((data) => {
    totalSkills++;
    if (data.level >= 80) completedSkills++;
    else if (data.level > 0) inProgressSkills++;
  });
  res.json({
    totalRoadmaps: userRoadmaps.length,
    totalSkills,
    completedSkills,
    inProgressSkills,
    overallProgress: totalSkills > 0 ? Math.round((completedSkills / totalSkills) * 100) : 0,
    recentActivity: userRoadmaps.slice(-3).map(r => ({
      roadmap: r.career,
      progress: r.progress,
      createdAt: r.createdAt
    }))
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
