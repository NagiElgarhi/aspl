import type { FC } from 'react';
import { ICONS } from './constants';

export type ItemType = 'project' | 'folder' | 'file';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  picture: string;
}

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
  driveId?: string;
  // File-specific properties
  content?: Blob;
  fileType?: string;
  size?: number;
}

export type NewItemData = Omit<FileSystemItem, 'id' | 'parentId' | 'children' | 'content' | 'fileType' | 'size' | 'driveId'>;