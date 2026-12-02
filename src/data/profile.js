export const profile = {
  name: 'Ajay Parmar',
  role: 'Full-Stack Developer',
  location: 'Vadodara, Gujarat, IN',
  phone: '+91 93130 52849',
  phoneHref: 'tel:+919313052849',
  email: 'parmarajay0865@gmail.com',
  emailHref: 'mailto:parmarajay0865@gmail.com',
  linkedin: 'https://linkedin.com/in/parmar-ajay',
  github: 'https://github.com/ajaydevx',
  summary:
    'Full-stack developer working across the MERN stack, MongoDB and AI integration. I use AI to move faster without breaking things — shipping robust, scalable products from first concept to production maintenance.',
  stats: [
    { value: 8.8, decimals: 1, suffix: '', label: 'BCA CGPA · ITM Vocational University' },
    { value: 80, decimals: 0, suffix: '%', label: 'Faster resume creation · AI Resume Builder' },
    { value: 10, decimals: 0, suffix: '+', label: 'Technologies across the stack' },
    { value: 3, decimals: 0, suffix: ' mo', label: 'Product internship · Fiscal Ox' },
  ],
  skills: [
    'HTML', 'CSS', 'JavaScript', 'React.js', 'Redux', 'Node.js',
    'Express.js', 'MongoDB', 'MySQL', 'Python',
  ],
  skillGroups: [
    {
      tag: 'Frontend',
      title: 'Interfaces that feel alive',
      items: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Redux'],
    },
    {
      tag: 'Backend',
      title: 'APIs & data layers',
      items: ['Node.js', 'Express.js', 'MongoDB', 'MySQL'],
    },
    {
      tag: 'AI & Tooling',
      title: 'AI-assisted delivery',
      items: ['Python', 'AI Integration', 'REST APIs', 'Git'],
    },
  ],
  experience: [
    {
      jobTitle: 'Product Developer Intern',
      company: 'Fiscal Ox',
      startDate: 'January 2025',
      endDate: 'March 2025',
      responsibilities: [
        'Spearheaded frontend development using HTML, CSS, JavaScript and jQuery.',
        'Contributed significantly to website development and enhancement.',
        'Led the design and implementation of key website features.',
        'Managed project timelines and resources for timely delivery.',
      ],
    },
  ],
  education: [
    {
      degree: 'Bachelor of Computer Application',
      institution: 'ITM Vocational University',
      duration: '2022 — 2025',
      grade: '8.8 CGPA',
    },
    {
      degree: 'HSC · Commerce',
      institution: 'Jawahar Navodaya Vidyalaya, Panchmahal',
      duration: '2022',
      grade: '76%',
    },
  ],
  certifications: [
    {
      name: 'Industrial Artificial Intelligence and Cloud Computing',
      issuer: 'Microsoft',
    },
  ],
  projects: [
    {
      id: '01',
      type: 'AI · Full-Stack',
      title: 'AI Resume Builder',
      desc: 'AI-powered tool that helps job seekers and students create professional resumes in under a minute — cutting resume creation time by up to 80%.',
      stack: ['React.js', 'Node.js', 'MongoDB', 'AI API'],
      metric: '−80% time',
      featured: true,
    },
    {
      id: '02',
      type: 'Recommendation Engine',
      title: 'Fashion Recommendation System',
      desc: 'Analyzes user preferences and retrieves personalized fashion suggestions from multiple platforms through e-commerce APIs.',
      stack: ['Python', 'React.js', 'E-commerce APIs'],
      metric: 'Personalized',
    },
    {
      id: '03',
      type: 'WebGL · Shaders',
      title: 'Bayer Pixel Portfolio',
      desc: 'This site. A custom GLSL pixel-flood engine, ordered 8×8 dithering and an adaptive theme extracted live from imagery.',
      stack: ['React 19', 'GLSL', 'GSAP', 'Lenis'],
      metric: '60 fps',
      meta: 'You are here',
    },
  ],
};