export type Theme = 'light' | 'dark';

export interface ProjectLink {
  label: string;
  href: string;
}

export interface ProjectItem {
  index: string;
  id: string;
  title: string;
  summary: string;
  contribution: string;
  metric: string;
  stack: string[];
  image: string;
  imageAlt: string;
  links: ProjectLink[];
  note?: string;
}

export interface StackGroup {
  category: string;
  items: string[];
}
