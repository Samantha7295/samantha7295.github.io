export const notebookTabs = [
  { id: 'experience', label: 'experience' },
  { id: 'hobbies', label: 'hobbies' },
  { id: 'contact', label: 'contact me' },
] as const;
export type NotebookTab = typeof notebookTabs[number]['id'];

export const experiences = [
  { company: 'TD Securities', title: 'Electronic Foreign Exchange Trading Intern', dates: 'Sep 2026 – Dec 2026' },
  { company: 'Citadel', title: 'Fixed Income and Macro Central Bank Challenge Competitor', dates: 'Apr 2026' },
  { company: 'CIBC Capital Markets', title: 'Sales and Trading Analyst Intern', specialization: 'Equity Derivatives Structured Notes', dates: 'Jan 2026 – Apr 2026' },
  { company: 'Scotiabank', title: 'Software Engineer Intern', dates: 'May 2025 – Aug 2025' },
  { company: 'Scotiabank', title: 'Global Risk Management Intern', dates: 'Sep 2024 – Dec 2024' },
  { company: 'United Parcel Service', title: 'Data Optimization Analyst Intern', dates: 'Jan 2024 – Apr 2024' },
];

export const contactLinks = [
  { label: 'email', value: 'sla@uwaterloo.ca', href: 'mailto:sla@uwaterloo.ca' },
  { label: 'linkedin', value: 'samanthala', href: 'https://www.linkedin.com/in/samanthala/' },
  { label: 'github', value: 'Samantha7295', href: 'https://github.com/Samantha7295' },
];
