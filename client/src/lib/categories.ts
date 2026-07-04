import {
  Briefcase,
  ChefHat,
  Code2,
  GraduationCap,
  HeartPulse,
  Languages,
  Music2,
  Palette,
  type LucideIcon,
} from 'lucide-react';

/**
 * The 8-category skill taxonomy from the design prototype. The server seed
 * uses the same ids; this module owns everything presentational about them.
 *
 * Tone classes are written out literally (never template-built) so the
 * Tailwind compiler can see and generate them.
 */
export const CATEGORY_IDS = [
  'tech',
  'language',
  'creative',
  'music',
  'fitness',
  'cooking',
  'business',
  'academic',
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  blurb: string;
  icon: LucideIcon;
  tone: string;
}

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  tech: {
    id: 'tech',
    name: 'Technology',
    blurb: 'Code, AI, hardware, dev tools',
    icon: Code2,
    tone: 'bg-cat-tech-bg text-cat-tech-fg',
  },
  language: {
    id: 'language',
    name: 'Languages',
    blurb: 'Fluency partners and tutors',
    icon: Languages,
    tone: 'bg-cat-language-bg text-cat-language-fg',
  },
  creative: {
    id: 'creative',
    name: 'Creative Arts',
    blurb: 'Design, illustration, photo',
    icon: Palette,
    tone: 'bg-cat-creative-bg text-cat-creative-fg',
  },
  music: {
    id: 'music',
    name: 'Music',
    blurb: 'Instruments, theory, production',
    icon: Music2,
    tone: 'bg-cat-music-bg text-cat-music-fg',
  },
  fitness: {
    id: 'fitness',
    name: 'Fitness & Wellness',
    blurb: 'Movement, yoga, nutrition',
    icon: HeartPulse,
    tone: 'bg-cat-fitness-bg text-cat-fitness-fg',
  },
  cooking: {
    id: 'cooking',
    name: 'Cooking',
    blurb: 'Cuisines, baking, knife skills',
    icon: ChefHat,
    tone: 'bg-cat-cooking-bg text-cat-cooking-fg',
  },
  business: {
    id: 'business',
    name: 'Business',
    blurb: 'Marketing, finance, ops',
    icon: Briefcase,
    tone: 'bg-cat-business-bg text-cat-business-fg',
  },
  academic: {
    id: 'academic',
    name: 'Academic',
    blurb: 'Maths, sciences, writing',
    icon: GraduationCap,
    tone: 'bg-cat-academic-bg text-cat-academic-fg',
  },
};

/** Avatar gradient palette from the prototype — assigned to users by index. */
export const AVATAR_GRADIENTS = [
  'linear-gradient(135deg,#6E45F2,#B65EE3)',
  'linear-gradient(135deg,#FB5E40,#FFA663)',
  'linear-gradient(135deg,#14B987,#34D7A8)',
  'linear-gradient(135deg,#3B82F6,#60A5FA)',
  'linear-gradient(135deg,#E49B17,#F5B528)',
  'linear-gradient(135deg,#E5484D,#F97066)',
  'linear-gradient(135deg,#322F6E,#6E45F2)',
  'linear-gradient(135deg,#0B7A57,#34D7A8)',
] as const;
