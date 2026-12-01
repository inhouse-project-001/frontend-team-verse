import { BookOpen, FileText, GraduationCap, Video } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Tone } from '@/components/common/IconTile';
import type { ModuleType } from '@/types/domain';

export const MODULE_META: Record<ModuleType, { label: string; icon: LucideIcon; tone: Tone }> = {
  video: { label: 'Video', icon: Video, tone: 'magenta' },
  article: { label: 'Article', icon: BookOpen, tone: 'cyan' },
  doc: { label: 'Doc', icon: FileText, tone: 'blue' },
  course: { label: 'Course', icon: GraduationCap, tone: 'green' },
};
