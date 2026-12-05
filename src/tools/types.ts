import type { ComponentType, LazyExoticComponent } from 'react';
import type { LucideIcon } from 'lucide-react';

export type ToolCategory = 'sharing' | 'media' | 'image' | 'pdf' | 'privacy' | 'utility';

export interface ToolDefinition {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  category: ToolCategory;
  badge: string;
  accentGradient: string;
  icon: LucideIcon;
  featured?: boolean;
  component: LazyExoticComponent<ComponentType>;
}

export const CATEGORY_LABELS: Record<'all' | ToolCategory, string> = {
  all: 'Semua',
  sharing: 'Cross-Device',
  media: 'Audio & Media',
  image: 'Image Studio',
  pdf: 'PDF & Dokumen',
  privacy: 'Privasi',
  utility: 'Daily Utility',
};
