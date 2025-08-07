import React from 'react';
import type { FileSystemItem } from './types';

// SVG Icons as React Components
const FolderIcon: React.FC<{className?: string}> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9.75h16.5m-16.5 0a2.25 2.25 0 0 1-2.25-2.25V5.25c0-1.242 1.008-2.25 2.25-2.25h3.75a2.25 2.25 0 0 1 1.5.659l2.122 2.121c.14.141.331.22.53.22H19.5a2.25 2.25 0 0 1 2.25 2.25v.75M3.75 9.75v10.125c0 1.242 1.008 2.25 2.25 2.25h10.5c1.242 0 2.25-1.008 2.25-2.25V9.75" />
  </svg>
);

const ArchiveIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
    </svg>
);

const MarketingIcon: React.FC<{className?: string}> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 1 0 7.5 7.5h-7.5V6Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0 0 13.5 3v7.5Z" />
  </svg>
);

const CodeIcon: React.FC<{className?: string}> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5" />
  </svg>
);

const EmailIcon: React.FC<{className?: string}> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
  </svg>
);

const StoryIcon: React.FC<{className?: string}> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
  </svg>
);

const SentimentIcon: React.FC<{className?: string}> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9.75h.008v.008H9V9.75Zm6 0h.008v.008H15V9.75Z" />
  </svg>
);

const TravelIcon: React.FC<{className?: string}> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.5-11.494a1.5 1.5 0 0 1 0 2.492l-5.25 4.5a1.5 1.5 0 0 1-1.885.233l-2.625-1.125a1.5 1.5 0 0 0-1.885.233l-5.25 4.5a1.5 1.5 0 0 1 0-2.492l5.25-4.5a1.5 1.5 0 0 1 1.885-.233l2.625 1.125a1.5 1.5 0 0 0 1.885-.233l5.25-4.5Z" />
  </svg>
);

const FileIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
    </svg>
);

const ImageIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
    </svg>
);


export const ICONS = {
  Folder: FolderIcon,
  Archive: ArchiveIcon,
  Marketing: MarketingIcon,
  Code: CodeIcon,
  Email: EmailIcon,
  Story: StoryIcon,
  Sentiment: SentimentIcon,
  Travel: TravelIcon,
  File: FileIcon,
  Image: ImageIcon,
};

export const COLORS = ['blue', 'emerald', 'rose', 'amber', 'violet', 'sky'];

export const INITIAL_ITEMS: Record<string, FileSystemItem> = {
  'root': {
    id: 'root',
    parentId: null,
    type: 'folder',
    title: 'Home',
    children: ['proj-1', 'proj-2', 'folder-1', 'folder-archive', 'proj-3'],
  },
  'proj-1': {
    id: 'proj-1',
    parentId: 'root',
    type: 'project',
    title: 'Marketing Copy Generator',
    description: 'A model to generate catchy ad copy for products.',
    iconName: 'Marketing',
    color: 'blue',
    children: [],
  },
  'proj-2': {
    id: 'proj-2',
    parentId: 'root',
    type: 'project',
    title: 'Smart Code Assistant',
    description: 'A project to help developers write code.',
    iconName: 'Code',
    color: 'emerald',
    children: [],
  },
  'proj-3': {
    id: 'proj-3',
    parentId: 'root',
    type: 'project',
    title: 'Email Classifier',
    description: 'A system to automatically categorize incoming emails.',
    iconName: 'Email',
    color: 'rose',
    children: [],
  },
  'folder-1': {
    id: 'folder-1',
    parentId: 'root',
    type: 'folder',
    title: 'Side Projects',
    description: 'A collection of experimental and personal projects.',
    children: ['proj-4', 'proj-5', 'proj-6'],
    color: 'amber',
  },
  'folder-archive': {
    id: 'folder-archive',
    parentId: 'root',
    type: 'folder',
    title: 'Archive',
    description: 'Completed or deprecated projects.',
    children: [],
    color: 'violet',
    iconName: 'Archive'
  },
  'proj-4': {
    id: 'proj-4',
    parentId: 'folder-1',
    type: 'project',
    title: 'Kids Story Generator',
    description: 'A creative tool for writing short stories for children.',
    iconName: 'Story',
    color: 'amber',
    children: [],
  },
  'proj-5': {
    id: 'proj-5',
    parentId: 'folder-1',
    type: 'project',
    title: 'Customer Sentiment Analysis',
    description: 'Analyze customer opinions in reviews and comments.',
    iconName: 'Sentiment',
    color: 'violet',
    children: [],
  },
  'proj-6': {
    id: 'proj-6',
    parentId: 'folder-1',
    type: 'project',
    title: 'Travel Itinerary Planner',
    description: 'Create schedules and routes for trips.',
    iconName: 'Travel',
    color: 'sky',
    children: [],
  },
};