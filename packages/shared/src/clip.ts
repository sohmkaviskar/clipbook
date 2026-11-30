export type ClipCategory = 'general' | 'work' | 'code' | 'personal' | 'ideas' | 'links';

export interface Clip {
  id: string;
  title: string;
  content: string;
  type: 'link' | 'email' | 'code' | 'text' | 'snippet' | 'image';
  category: ClipCategory;
  imageUrl?: string;
  pinned: boolean;
  favorite: boolean;
  copyCount: number;
  createdAt: string;
}
