import React, { useState, useMemo, useCallback, useEffect } from 'react';
import Header from './components/Header';
import FolderCard from './components/FolderCard';
import AddProjectModal from './components/AddProjectModal';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import * as db from './db';
import * as drive from './googleDriveService';
import type { FileSystemItem, NewItemData, UserProfile } from './types';
import ProjectView from './components/ProjectView';
import JSZip from 'jszip';

// --- Loading Overlay Component ---
const LoadingOverlay: React.FC<{ message: string }> = ({ message }) => (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-[100] flex flex-col justify-center items-center p-4 backdrop-blur-sm">
        <svg className="animate-spin h-10 w-10 text-white mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="text-xl font-semibold text-slate-200 text-center">{message}</p>
    </div>
);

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
  const [isLoading, setIsLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState('Loading your projects...');
  
  // --- Auth & Sync State ---
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isGoogleClientReady, setIsGoogleClientReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);


  useEffect(() => {
    const loadData = async () => {
      try {
        await db.initDB();
        const allItems = await db.getAllItems();
        setItems(allItems);
      } catch (error) {
        console.error("Failed to load data from local database.", error);
        setLoadingMessage('Could not load your data. Please try refreshing the page.');
        return;
      }
      setIsLoading(false);
    };
    
    const initializeGoogle = async () => {
        try {
            await drive.initializeGoogleClients();
            setIsGoogleClientReady(true);
        } catch(error) {
            console.error("Could not initialize Google's services.", error);
            setSyncStatus('error');
            setSyncError("Could not connect to Google's services. Please check your internet connection and ad-blocker settings.");
        }
    };
    
    loadData();
    initializeGoogle();
    
    // Clean up DB connection on component unmount
    return () => {
      db.closeDB();
    };
  }, []);

  // --- Auth & Sync Handlers ---
  const handleSignIn = useCallback(async () => {
    try {
        const profile = await drive.signIn();
        setUserProfile(profile);
        return profile;
    } catch (error) {
        console.error("Sign-in failed:", error);
        setSyncStatus('error');
        setSyncError((error as Error).message || "Sign-in failed. Please try again.");
        return null;
    }
  }, []);

  const handleSignOut = useCallback(() => {
    drive.signOut();
    setUserProfile(null);
    setSyncStatus('idle');
  }, []);

  const handleSync = useCallback(async () => {
    let profile = userProfile;
    if (!profile) {
        profile = await handleSignIn();
    }
    if (!profile) return; // Sign-in failed or was cancelled

    setSyncStatus('syncing');
    setSyncError(null);
    try {
        // Placeholder for real sync logic
        console.log("Starting sync...");
        await drive.findOrCreateAppFolder(); // Example API call
        console.log("Sync logic would go here...");
        
        // Simulate sync delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        setSyncStatus('success');
        console.log("Sync completed successfully.");
        // After a real sync, you would update the local `items` state
        // with the merged data.
    } catch(error) {
        console.error("Sync process failed:", error);
        setSyncStatus('error');
        setSyncError((error as Error).message || "An unknown error occurred during sync.");
    }
  }, [userProfile, handleSignIn]);

  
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
  
  const handleDownloadItem = useCallback(async (itemId: string) => {
    if (!items) return;
    const rootItem = items[itemId];
    if (!rootItem) return;

    setIsLoading(true);
    setLoadingMessage(`Preparing "${rootItem.title}" for download...`);
    
    setTimeout(async () => {
        try {
            const zip = new JSZip();
            const filesToZip: { path: string, content: Blob }[] = [];
    
            const collectFilesRecursive = (id: string, path: string) => {
                const item = items[id];
                if (!item) return;
    
                if (item.type === 'file' && item.content) {
                    filesToZip.push({ path: `${path}${item.title}`, content: item.content });
                } else if ((item.type === 'folder' || item.type === 'project') && item.children) {
                    const newPath = `${path}${item.title}/`;
                    item.children.forEach(childId => {
                        collectFilesRecursive(childId, newPath);
                    });
                }
            };
    
            if ((rootItem.type === 'folder' || rootItem.type === 'project')) {
                collectFilesRecursive(itemId, '');
            } else if (rootItem.type === 'file' && rootItem.content) {
                 filesToZip.push({ path: rootItem.title, content: rootItem.content });
            }
    
            if (filesToZip.length === 0) {
                alert("This item is empty and cannot be downloaded.");
                setIsLoading(false);
                return;
            }
    
            for (const file of filesToZip) {
                zip.file(file.path, file.content);
            }
    
            const content = await zip.generateAsync({ type: "blob" });
            const url = URL.createObjectURL(content);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${rootItem.title}.zip`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error("Failed to generate zip file", err);
            alert("An error occurred while preparing your download.");
        } finally {
            setIsLoading(false);
        }
    }, 10);
  }, [items]);

  if (isLoading || !items) {
    return <LoadingOverlay message={loadingMessage} />;
  }

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {(isLoading || syncStatus === 'syncing') && <LoadingOverlay message={syncStatus === 'syncing' ? 'Syncing with Google Drive...' : loadingMessage} />}
      <Header
        userProfile={userProfile}
        onSignOut={handleSignOut}
        onSync={handleSync}
        syncStatus={syncStatus}
        isGoogleClientReady={isGoogleClientReady}
      />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
        {selectedProject ? (
           <ProjectView
              project={selectedProject}
              files={projectFiles}
              onBack={handleBackToExplorer}
              onFileUpload={handleFileUpload}
              onFileRequestDelete={handleRequestDelete}
              onFileDownload={handleFileDownload}
              onProjectDownload={handleDownloadItem}
            />
        ) : (
          <>
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div className="text-center md:text-left">
                    <h1 className="text-3xl md:text-4xl font-bold text-slate-100">Your Projects</h1>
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
                            onRequestDownload={handleDownloadItem}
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
        <p>All data is stored locally in your browser.</p>
        {syncError && <p className="text-red-400 mt-1">{syncError}</p>}
        {syncStatus === 'success' && <p className="text-green-400 mt-1">Last synced successfully with Google Drive.</p>}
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