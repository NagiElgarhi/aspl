
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import Header from './components/Header';
import FolderCard from './components/FolderCard';
import AddProjectModal from './components/AddProjectModal';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import * as db from './db';
import type { FileSystemItem, NewItemData } from './types';
import ProjectView from './components/ProjectView';

// --- Breadcrumbs Component ---
interface BreadcrumbsProps {
  items: Record<string, FileSystemItem>;
  currentFolderId: string;
  onNavigate: (folderId: string) => void;
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, currentFolderId, onNavigate }) => {
  const path = useMemo(() => {
    const buildPath = (id: string): FileSystemItem[] => {
      const item = items[id];
      if (!item) return [];
      if (item.parentId === null) return [item];
      return [...buildPath(item.parentId), item];
    };
    return buildPath(currentFolderId);
  }, [items, currentFolderId]);

  return (
    <nav aria-label="breadcrumb" className="mb-6 flex items-center gap-2 text-lg text-slate-400">
      {path.map((item, index) => (
        <React.Fragment key={item.id}>
          {index > 0 && <span className="text-slate-500">/</span>}
          <button
            onClick={() => onNavigate(item.id)}
            className={`font-semibold rounded-md p-1 px-2 transition-colors ${index === path.length - 1 ? 'text-slate-100' : 'text-slate-400 hover:bg-white/10 hover:text-slate-200'}`}
            aria-current={index === path.length - 1 ? 'page' : undefined}
          >
            {item.title}
          </button>
        </React.Fragment>
      ))}
    </nav>
  );
};


// --- Main App Component ---
const App: React.FC = () => {
  const [items, setItems] = useState<Record<string, FileSystemItem> | null>(null);
  const [currentFolderId, setCurrentFolderId] = useState('root');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<FileSystemItem | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        await db.initDB();
        const allItems = await db.getAllItems();
        setItems(allItems);
      } catch (error) {
        console.error("Failed to load data from DB", error);
      }
    };
    loadData();
  }, []);
  
  // --- Navigation & View Logic ---
  const handleNavigate = (folderId: string) => {
    setCurrentFolderId(folderId);
    setSelectedProjectId(null);
  };
  
  const handleOpenProject = (projectId: string) => {
    setSelectedProjectId(projectId);
  };

  const handleBackToExplorer = () => {
    setSelectedProjectId(null);
  };

  // --- Data Display Logic ---
  const currentFolder = items?.[currentFolderId];
  const displayedItems = useMemo(() => {
    if (!items || !currentFolder) return [];
    return currentFolder.children?.map(id => items[id]).filter(Boolean) ?? [];
  }, [items, currentFolderId]);
  
  const selectedProject = selectedProjectId ? items?.[selectedProjectId] : null;
  const projectFiles = useMemo(() => {
    if (!items || !selectedProject || !selectedProject.children) return [];
    return selectedProject.children.map(id => items[id]).filter(Boolean);
  }, [items, selectedProject]);


  // --- CRUD Operations ---
  const handleAddItem = useCallback(async (newItemData: NewItemData) => {
    if (!items) return;
    const newItemId = `${newItemData.type}-${Date.now()}`;
    const newItem: FileSystemItem = {
      ...newItemData,
      id: newItemId,
      parentId: currentFolderId,
    };
    if (newItem.type === 'folder' || newItem.type === 'project') {
      newItem.children = [];
    }
    
    const parent = { ...items[currentFolderId] };
    parent.children = [...(parent.children || []), newItemId];

    await db.updateItems([newItem, parent]);

    setItems(prevItems => ({
      ...prevItems!,
      [newItemId]: newItem,
      [currentFolderId]: parent,
    }));
    setIsModalOpen(false);
  }, [currentFolderId, items]);

  const handleRequestDelete = useCallback((itemId: string) => {
    if (!items?.[itemId]) return;
    setItemToDelete(items[itemId]);
  }, [items]);

  const handleConfirmDelete = useCallback(async () => {
    if (!items || !itemToDelete) return;

    const { id: itemId, parentId, type } = itemToDelete;

    if (type === 'file') {
        if (!parentId || !items[parentId]) return;
        const parentProject = items[parentId];
        
        const updatedParent = {
            ...parentProject,
            children: parentProject.children?.filter(id => id !== itemId)
        };

        await db.deleteItems([itemId]);
        await db.updateItems([updatedParent]);

        setItems(prev => {
            if (!prev) return null;
            const newItems = { ...prev };
            delete newItems[itemId];
            newItems[parentId] = updatedParent;
            return newItems;
        });
    } else {
        const itemsToDeleteSet = new Set<string>();
        const findChildrenRecursive = (id: string) => {
            itemsToDeleteSet.add(id);
            const item = items[id];
            if (item?.children) {
                item.children.forEach(childId => findChildrenRecursive(childId));
            }
        };
        findChildrenRecursive(itemId);
        
        let parentToUpdate: FileSystemItem | null = null;
        if (parentId && items[parentId]) {
            parentToUpdate = { ...items[parentId] };
            parentToUpdate.children = parentToUpdate.children?.filter(id => id !== itemId);
        }
        
        await db.deleteItems(Array.from(itemsToDeleteSet));
        if (parentToUpdate) {
            await db.updateItems([parentToUpdate]);
        }

        setItems(prevItems => {
            if (!prevItems) return null;
            const newItems = { ...prevItems };
            itemsToDeleteSet.forEach(id => delete newItems[id]);
            if (parentToUpdate) {
                newItems[parentToUpdate.id] = parentToUpdate;
            }
            return newItems;
        });
    }
    
    setItemToDelete(null);
  }, [items, itemToDelete]);
  
  const handleDrop = useCallback(async (draggedItemId: string, targetFolderId: string | null) => {
    if (!items) return;
    
    const draggedItem = items[draggedItemId];
    const effectiveTargetId = targetFolderId || 'root';

    if (!draggedItem || draggedItem.parentId === effectiveTargetId) return;

    let currentParentId: string | null = effectiveTargetId;
    while(currentParentId) {
      if (currentParentId === draggedItemId) return; // Prevent dropping into self/child
      currentParentId = items[currentParentId]?.parentId ?? null;
    }

    const updates: FileSystemItem[] = [];

    const oldParentId = draggedItem.parentId;
    if (oldParentId && items[oldParentId]) {
        const oldParent = { ...items[oldParentId] };
        oldParent.children = oldParent.children?.filter(id => id !== draggedItemId);
        updates.push(oldParent);
    }
    
    const newParent = { ...items[effectiveTargetId] };
    newParent.children = [...(newParent.children || []), draggedItemId];
    updates.push(newParent);

    const updatedDraggedItem = { ...draggedItem, parentId: effectiveTargetId };
    updates.push(updatedDraggedItem);

    await db.updateItems(updates);

    setItems(prevItems => {
        const newItems = { ...prevItems! };
        updates.forEach(item => { newItems[item.id] = item; });
        return newItems;
    });
  }, [items]);

  const handleBackgroundDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const data = JSON.parse(e.dataTransfer.getData('application/json'));
    handleDrop(data.id, currentFolderId);
  };
  
  // --- File Handling ---
  const handleFileUpload = useCallback(async (files: FileList, projectId: string) => {
    if (!items) return;
    const parentProject = items[projectId];
    if (!parentProject) return;

    const newFileItems: FileSystemItem[] = [];
    const newFileIds: string[] = [];

    for (const file of Array.from(files)) {
      const fileId = `file-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      newFileItems.push({
        id: fileId,
        parentId: projectId,
        type: 'file',
        title: file.name,
        content: file,
        fileType: file.type,
        size: file.size,
      });
      newFileIds.push(fileId);
    }
    
    const updatedParent = {
      ...parentProject,
      children: [...(parentProject.children || []), ...newFileIds],
    };

    await db.updateItems([...newFileItems, updatedParent]);

    setItems(prev => {
        const newItems = { ...prev! };
        newFileItems.forEach(file => newItems[file.id] = file);
        newItems[projectId] = updatedParent;
        return newItems;
    });
  }, [items]);

  const handleFileDownload = useCallback((item: FileSystemItem) => {
    if (!item.content) return;
    const url = URL.createObjectURL(item.content);
    const a = document.createElement('a');
a.href = url;
    a.download = item.title;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);

  if (!items) {
    return (
        <div className="min-h-screen flex justify-center items-center">
            <h1 className="text-2xl font-bold text-slate-300">Loading projects...</h1>
        </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
        {selectedProject ? (
           <ProjectView
              project={selectedProject}
              files={projectFiles}
              onBack={handleBackToExplorer}
              onFileUpload={handleFileUpload}
              onFileRequestDelete={handleRequestDelete}
              onFileDownload={handleFileDownload}
            />
        ) : (
          <>
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div className="text-center md:text-left">
                    <h1 className="text-3xl md:text-4xl font-bold text-slate-100">Your AI Studio Projects</h1>
                    <p className="mt-2 text-lg text-slate-400">
                        Organize your projects into folders and upload your files directly.
                    </p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex-shrink-0 order-first md:order-last px-5 py-3 font-semibold text-white bg-white/10 rounded-lg border border-white/20 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 backdrop-blur-sm"
                >
                    + Add New
                </button>
            </div>
            
            <Breadcrumbs items={items} currentFolderId={currentFolderId} onNavigate={handleNavigate} />
            
            <div 
              className="min-h-[400px] p-2 -m-2 rounded-lg"
              onDrop={handleBackgroundDrop}
              onDragOver={(e) => e.preventDefault()}
            >
              {displayedItems.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
                      {displayedItems.map((item: FileSystemItem) => (
                          <FolderCard 
                            key={item.id} 
                            item={item} 
                            allItems={items}
                            onNavigate={handleNavigate} 
                            onOpenProject={handleOpenProject}
                            onRequestDelete={handleRequestDelete} 
                            onDrop={handleDrop} />
                      ))}
                  </div>
              ) : (
                  <div className="text-center py-16 px-6 border-2 border-dashed border-slate-700 rounded-xl bg-slate-900/50 h-full flex flex-col justify-center items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                      </svg>
                      <h3 className="mt-4 text-xl font-semibold text-slate-300">This folder is empty</h3>
                      <p className="mt-2 text-slate-400">You can add new items or drag them here.</p>
                  </div>
              )}
            </div>
          </>
        )}
      </main>
      <footer className="text-center py-4 text-slate-500 text-sm">
        <p>Created for demonstration purposes. The data shown is mock data.</p>
        <p>
          This application cannot access your actual data on 
          <a href="https://aistudio.google.com/apps?source=user" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
            Google AI Studio
          </a>.
        </p>
      </footer>
      {itemToDelete && (
        <ConfirmDeleteModal
          isOpen={!!itemToDelete}
          onClose={() => setItemToDelete(null)}
          onConfirm={handleConfirmDelete}
          item={itemToDelete}
          allItems={items}
        />
      )}
      {isModalOpen && (
        <AddProjectModal
          onClose={() => setIsModalOpen(false)}
          onSave={handleAddItem}
        />
      )}
    </div>
  );
};

export default App;
