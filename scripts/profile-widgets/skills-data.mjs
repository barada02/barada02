const devicon = (slug, variant = 'original', latest = false) =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon${latest ? '@latest' : ''}/icons/${slug}/${slug}-${variant}.svg`;

export const skillCategories = [
  {
    name: 'Programming Languages',
    accent: '#fe428e',
    items: [
      { label: 'Python', icon: devicon('python') },
      { label: 'JavaScript', icon: devicon('javascript') },
      { label: 'TypeScript', icon: devicon('typescript') },
      { label: 'C++', icon: devicon('cplusplus') },
      { label: 'Dart', icon: devicon('dart') },
      { label: 'PHP', icon: devicon('php') },
    ],
  },
  {
    name: 'AI/ML & Data Science',
    accent: '#f8d847',
    items: [
      { label: 'PyTorch', icon: devicon('pytorch') },
      { label: 'TensorFlow', icon: devicon('tensorflow') },
      { label: 'OpenCV', icon: devicon('opencv') },
      { label: 'Kaggle', icon: devicon('kaggle') },
      { label: 'Hugging Face', icon: 'https://huggingface.co/datasets/huggingface/brand-assets/resolve/main/hf-logo.svg' },
    ],
  },
  {
    name: 'Frontend Development',
    accent: '#a9fef7',
    items: [
      { label: 'React', icon: devicon('react') },
      { label: 'React Native', icon: devicon('reactnative', 'original-wordmark', true) },
      { label: 'Flutter', icon: devicon('flutter') },
      { label: 'HTML5', icon: devicon('html5') },
      { label: 'CSS3', icon: devicon('css3') },
    ],
  },
  {
    name: 'Databases & Cloud',
    accent: '#7c83fd',
    items: [
      { label: 'MongoDB', icon: devicon('mongodb') },
      { label: 'MySQL', icon: devicon('mysql') },
      { label: 'SQL Server', icon: devicon('microsoftsqlserver', 'plain') },
      { label: 'SQLite', icon: devicon('sqlite') },
      { label: 'Firebase', icon: devicon('firebase', 'plain') },
      { label: 'GCP', icon: devicon('googlecloud') },
      { label: 'Cloud Run', icon: devicon('cloudrun', 'original', true) },
    ],
  },
  {
    name: 'Tools & Others',
    accent: '#51e5a8',
    items: [
      { label: 'VS Code', icon: devicon('vscode') },
      { label: 'GraphQL', icon: devicon('graphql', 'plain') },
      { label: 'Terraform', icon: devicon('terraform') },
      { label: 'FastAPI', icon: devicon('fastapi', 'plain', true) },
    ],
  },
];
