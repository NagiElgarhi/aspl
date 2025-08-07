import type { FC } from 'react';
import { ICONS } from './constants';

export type ItemType = 'project' | 'folder' | 'file';

export interface FileSystemItem {
  id: string;
  parentId: string | null;
  type: ItemType;
  title: string;
  description?: string;
  // Optional properties
  children?: string[];
  iconName?: keyof typeof ICONS;
  color?: string;
  // File-specific properties
  content?: Blob;
  fileType?: string;
  size?: number;
}

export type NewItemData = Omit<FileSystemItem, 'id' | 'parentId' | 'children' | 'content' | 'fileType' | 'size'>;