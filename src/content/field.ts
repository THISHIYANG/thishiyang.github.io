export type FieldItemType =
  | 'GAME'
  | 'WORK'
  | 'ARTICLE'
  | 'SOCIAL'
  | 'LIFE'
  | 'NOTE';

export interface FieldItem {
  id: string;
  type: FieldItemType;
  title: string;
  number: string;

  x: number;
  y: number;

  rotation: number;

  width: number;
  height: number;

  z: number;

  year: number;
  status?: 'WIP' | 'RELEASED' | 'ARCHIVE' | 'STUDY';

  href?: string;
  eyebrow?: string;
  summary?: string;
  meta?: string[];
  openLabel?: string;
}

export const fieldItems: FieldItem[] = [];
