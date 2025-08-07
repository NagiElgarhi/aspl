import React, { useState } from 'react';
import { ICONS, COLORS } from '../constants';
import type { NewItemData, ItemType } from '../types';

interface AddItemModalProps {
  onClose: () => void;
  onSave: (item: NewItemData) => void;
}

const colorClasses: { [key: string]: { bg: string, ring: string, text: string } } = {
  blue: { bg: 'bg-blue-500', ring: 'ring-blue-400', text: 'text-blue-400' },
  emerald: { bg: 'bg-emerald-500', ring: 'ring-emerald-400', text: 'text-emerald-400' },
  rose: { bg: 'bg-rose-500', ring: 'ring-rose-400', text: 'text-rose-400' },
  amber: { bg: 'bg-amber-500', ring: 'ring-amber-400', text: 'text-amber-400' },
  violet: { bg: 'bg-violet-500', ring: 'ring-violet-400', text: 'text-violet-400' },
  sky: { bg: 'bg-sky-500', ring: 'ring-sky-400', text: 'text-sky-400' },
};

const AddProjectModal: React.FC<AddItemModalProps> = ({ onClose, onSave }) => {
  const [itemType, setItemType] = useState<ItemType>('project');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [iconName, setIconName] = useState<keyof typeof ICONS>('Marketing');
  const [color, setColor] = useState('blue');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
        alert("Please enter a title.");
        return;
    }

    let data: NewItemData;
    if (itemType === 'project') {
      data = { title, description, iconName, color, type: 'project' };
    } else {
      // Allow custom icon for folders now
      data = { title, description, color, type: 'folder', iconName };
    }
    onSave(data);
  };

  const iconKeys = Object.keys(ICONS).filter(k => k !== 'Folder' && k !== 'File' && k !== 'Image') as (keyof typeof ICONS)[];

  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center p-4 backdrop-blur-sm" 
        aria-modal="true" 
        role="dialog"
        onClick={onClose}
    >
      <div 
        className="bg-slate-900/70 border border-slate-700/50 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto flex flex-col backdrop-blur-xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 border-b border-slate-700/50">
            <h2 className="text-2xl font-bold text-slate-100">Add New Item</h2>
        </div>
        <form id="addItemForm" onSubmit={handleSubmit} className="flex-grow p-6 space-y-6">
          <div className='bg-slate-800/50 p-1 rounded-lg flex space-x-1'>
            <button type="button" onClick={() => setItemType('project')} className={`w-1/2 p-2 rounded-md font-semibold transition-all duration-200 ${itemType === 'project' ? 'bg-slate-700 shadow text-blue-400' : 'text-slate-400 hover:bg-slate-800/50'}`}>
              Project
            </button>
            <button type="button" onClick={() => setItemType('folder')} className={`w-1/2 p-2 rounded-md font-semibold transition-all duration-200 ${itemType === 'folder' ? 'bg-slate-700 shadow text-amber-400' : 'text-slate-400 hover:bg-slate-800/50'}`}>
              Folder
            </button>
          </div>
          
          <div>
            <label htmlFor="title" className="block text-sm font-bold text-slate-300 mb-2">
              {itemType === 'project' ? 'Project Title' : 'Folder Name'} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-slate-600 bg-slate-700 text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-bold text-slate-300 mb-2">
              Description (optional)
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-slate-600 bg-slate-700 text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            ></textarea>
          </div>
              
          <div>
            <span className="block text-sm font-bold text-slate-300 mb-2">Choose an icon</span>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
              {iconKeys.map(key => {
                const Icon = ICONS[key];
                const isSelected = iconName === key;
                return (
                  <button
                    type="button"
                    key={key}
                    onClick={() => setIconName(key)}
                    className={`flex items-center justify-center p-3 rounded-lg border-2 transition-all ${isSelected ? `ring-2 ring-offset-2 ring-offset-slate-800 ${colorClasses[color].ring} ${colorClasses[color].text} border-transparent` : 'border-slate-600 text-slate-400 hover:bg-slate-700 hover:border-slate-500'}`}
                    aria-label={`Select icon ${key}`}
                  >
                    <Icon className="w-8 h-8" />
                  </button>
                );
              })}
            </div>
          </div>
          
          <div>
             <span className="block text-sm font-bold text-slate-300 mb-2">Choose a color</span>
             <div className="flex flex-wrap gap-3">
                {COLORS.map(c => {
                    const isSelected = color === c;
                    return (
                        <button
                            type="button"
                            key={c}
                            onClick={() => setColor(c)}
                            className={`w-10 h-10 rounded-full transition-all border-2 border-transparent ${colorClasses[c].bg} ${isSelected ? 'ring-4 ring-offset-2 ring-offset-slate-900 ' + colorClasses[c].ring : ''}`}
                            aria-label={`Select color ${c}`}
                        ></button>
                    )
                })}
             </div>
          </div>
        </form>
        <div className="flex justify-end items-center p-6 bg-slate-900/50 border-t border-slate-700/50 rounded-b-2xl space-x-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-300 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-slate-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="addItemForm"
              className="px-6 py-2 text-sm font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-sky-500"
            >
              Save
            </button>
          </div>
      </div>
    </div>
  );
};

export default AddProjectModal;