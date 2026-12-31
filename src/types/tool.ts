import type { LucideIcon } from "lucide-react";

export interface Category {
  slug: string;
  name: string;
  description: string;
  icon: LucideIcon;
  /** Position in menus and listings (lowest first). */
  order: number;
  /** Short paragraphs shown on the category page. */
  overview?: string[];
  /** Common jobs on the category page; [[tool-slug]] links a tool. */
  tasks?: CategoryTask[];
}

export interface CategoryTask {
  title: string;
  text: string;
}

/** Whether the tool can be used at all. */
export type ToolAvailability = "coming-soon" | "available";

/**
 * Who can use it. Kept separate from availability so a tool can be available
 * to everyone while some of its features need Premium ("freemium").
 */
export type ToolAccess = "free" | "premium" | "freemium";

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface Tool {
  /** URL segment: /tools/<slug>. Routes are always derived from this. */
  slug: string;
  name: string;
  description: string;
  icon: LucideIcon;
  /** Primary category slug. */
  category: string;
  /** Other categories the tool is also listed under. */
  extraCategories: string[];
  /** Higher is more popular. Drives the homepage and "popular" sorting. */
  popularity: number;
  availability: ToolAvailability;
  access: ToolAccess;
  /** Individual features that need Premium (for "freemium" or "premium"). */
  premiumFeatures: string[];
  /** Implemented optional Lifetime batch ZIP export; existing downloads stay free. */
  batchExport?: "premium";
  /** Implemented higher limits with Lifetime; existing free allowances stay unchanged. */
  lifetimeLimits?: true;
  /** Extra search terms. */
  keywords: string[];
  /** What the tool does, shown on its page. */
  capabilities: string[];
  /** Whether the tool works on files the visitor picks from their device. */
  acceptsFiles: boolean;
  /** Optional overrides; sensible defaults are generated when omitted. */
  steps?: string[];
  faq?: ToolFaq[];
}

export type ToolSort = "popular" | "az";
