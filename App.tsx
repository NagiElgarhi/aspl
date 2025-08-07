
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import Header from './components/Header';
import FolderCard from './components/FolderCard';
import AddProjectModal from './components/AddProjectModal';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import * as db from './db';
import type { FileSystemItem, NewItemData, UserProfile } from './types';
import ProjectView from './components/ProjectView';
import JSZip from 'jszip';
import * as googleDrive from './googleDriveService';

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

// --- Login Screen Component ---
const LoginScreen: React.FC<{ onSignIn: () => void, isLoading: boolean }> = ({ onSignIn, isLoading }) => (
    <div className="min-h-screen flex flex-col justify-center items-center text-center p-4">
        <div className="flex items-center space-x-4 mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-100">AI Studio Projects Library</h1>
        </div>
        <p className="max-w-2xl mb-10 text-lg text-slate-400">
            Sign in with your Google Account to manage your projects. Your data is stored securely in your browser and can be optionally synced to a private folder in your Google Drive.
        </p>
        <button
            onClick={onSignIn}
            disabled={isLoading}
            className="flex items-center gap-3 px-6 py-3 font-semibold text-white bg-blue-600 rounded-lg shadow-lg hover:bg-blue-700 transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-950 focus:ring-blue-500 disabled:bg-slate-500 disabled:cursor-wait"
        >
            <svg className="w-6 h-6" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M44.5 24.3H42.5V24C42.5 13.2 33.8 4.5 23 4.5C12.2 4.5 3.5 13.2 3.5 24C3.5 34.8 12.2 43.5 23 43.5C28.7 43.5 33.8 41.1 37.4 37.5L34.5 34.6C31.8 37.2 27.7 39 23 39C14.7 39 8 32.3 8 24C8 15.7 14.7 9 23 9C31.3 9 38 15.7 38 24V24.3H24.5V28.8H38.1C37.7 31.8 36.4 34 34.5 34.6L37.4 37.5C39.9 35.3 41.5 32.2 42.1 28.8H44.5V24.3Z" fill="white"/>
            </svg>
            <span>Sign In with Google</span>
        </button>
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
  const [user, setUser] = useState<UserProfile | null>(null);
  const [items, setItems] = useState<Record<string, FileSystemItem> | null>(null);
  const [currentFolderId, setCurrentFolderId] = useState('root');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<FileSystemItem | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Start loading initially for google client init
  const [loadingMessage, setLoadingMessage] = useState('Initializing services...');
  const [isSyncing, setIsSyncing] = useState(false);
  const [isGoogleClientReady, setGoogleClientReady] = useState(false);
  
  useEffect(() => {
    googleDrive.initializeGoogleClients()
      .then(() => {
        setGoogleClientReady(true);
        setIsLoading(false);
        setLoadingMessage('');
      })
      .catch((error: any) => {
        console.error("Fatal: Could not initialize Google services.", error);
        const message = error?.result?.error?.message || error?.message || "An unknown error occurred.";
        setLoadingMessage(`Connection to Google failed: ${message} Please check your Client ID and internet connection, then refresh the page.`);
        // No need to set isLoading to false, keep the overlay to show the error
      });
  }, []);

  const loadDataForUser = async (userId: string) => {
      try {
        await db.initDB(userId);
        const allItems = await db.getAllItems(userId);
        setItems(allItems);
      } catch (error) {
        console.error("Failed to load data from DB for user " + userId, error);
        setItems({}); // Set to empty to avoid app crash on load failure
      }
    };

  const handleSignIn = async () => {
    if (!isGoogleClientReady) return;
    setIsLoading(true);
    setLoadingMessage('Signing in with Google...');
    try {
        const userProfile = await googleDrive.signIn();
        setUser(userProfile);
        await loadDataForUser(userProfile.id);
    } catch (error) {
        console.error("Sign in failed", error);
        alert("Could not sign in with Google. The popup may have been closed or blocked. Please try again.");
    } finally {
        setIsLoading(false);
    }
  };

  const handleSignOut = () => {
      if (!window.confirm("Are you sure you want to sign out?")) return;
      googleDrive.signOut();
      db.closeDB();
      setUser(null);
      setItems(null);
      setCurrentFolderId('root');
      setSelectedProjectId(null);
  };
  
  // --- Google Drive Sync ---
  const syncItemToDrive = useCallback(async (itemId: string, parentDriveId: string) => {
    if (!items || !user) return;
    const item = items[itemId];
    // Skip if item doesn't exist or is already synced
    if (!item || item.driveId) return;

    setLoadingMessage(`Syncing: ${item.title}`);
    
    try {
        const createdDriveId = await googleDrive.uploadItem(item, parentDriveId);
    
        if (createdDriveId) {
            const updatedItem = { ...item, driveId: createdDriveId };
            
            await db.updateItems([updatedItem], user.id);
            setItems(prev => ({ ...prev!, [itemId]: updatedItem }));
    
            // If it's a folder/project, sync its children
            if ((item.type === 'folder' || item.type === 'project') && item.children) {
                for (const childId of item.children) {
                    await syncItemToDrive(childId, createdDriveId);
                }
            }
        }
    } catch(err) {
        console.error(`Failed to sync item ${item.title}:`, err);
        // Continue syncing other items
    }
  }, [items, user]);

  const handleSyncToDrive = useCallback(async () => {
    if (!items || !user) return;
    
    setIsSyncing(true);
    setIsLoading(true);
    setLoadingMessage('Starting sync with Google Drive...');

    try {
        const appFolderId = await googleDrive.findOrCreateAppFolder();
        const rootItem = items['root'];

        if (rootItem && rootItem.children) {
            for (const childId of rootItem.children) {
                await syncItemToDrive(childId, appFolderId);
            }
        }
        setLoadingMessage('Google Drive sync complete!');
        setTimeout(() => {
             setIsLoading(false);
             setIsSyncing(false);
        }, 1500)
    } catch (error) {
        console.error('Sync failed', error);
        alert('An error occurred during sync. Some items may not have been backed up. Please check the console for details.');
        setIsLoading(false);
        setIsSyncing(false);
    }
  }, [items, syncItemToDrive, user]);
  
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
    if (!items || !user) return;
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

    await db.updateItems([newItem, parent], user.id);

    setItems(prevItems => ({
      ...prevItems!,
      [newItemId]: newItem,
      [currentFolderId]: parent,
    }));
    setIsModalOpen(false);
  }, [currentFolderId, items, user]);

  const handleRequestDelete = useCallback((itemId: string) => {
    if (!items?.[itemId]) return;
    setItemToDelete(items[itemId]);
  }, [items]);

  const handleConfirmDelete = useCallback(async () => {
    if (!items || !itemToDelete || !user) return;

    const { id: itemId, parentId, type } = itemToDelete;

    if (type === 'file') {
        if (!parentId || !items[parentId]) return;
        const parentProject = items[parentId];
        
        const updatedParent = {
            ...parentProject,
            children: parentProject.children?.filter(id => id !== itemId)
        };

        await db.deleteItems([itemId], user.id);
        await db.updateItems([updatedParent], user.id);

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
        
        await db.deleteItems(Array.from(itemsToDeleteSet), user.id);
        if (parentToUpdate) {
            await db.updateItems([parentToUpdate], user.id);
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
  }, [items, itemToDelete, user]);
  
  const handleDrop = useCallback(async (draggedItemId: string, targetFolderId: string | null) => {
    if (!items || !user) return;
    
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

    await db.updateItems(updates, user.id);

    setItems(prevItems => {
        const newItems = { ...prevItems! };
        updates.forEach(item => { newItems[item.id] = item; });
        return newItems;
    });
  }, [items, user]);

  const handleBackgroundDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const data = JSON.parse(e.dataTransfer.getData('application/json'));
    handleDrop(data.id, currentFolderId);
  };
  
  // --- File Handling ---
  const handleFileUpload = useCallback(async (files: FileList, projectId: string) => {
    if (!items || !user) return;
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

    await db.updateItems([...newFileItems, updatedParent], user.id);

    setItems(prev => {
        const newItems = { ...prev! };
        newFileItems.forEach(file => newItems[file.id] = file);
        newItems[projectId] = updatedParent;
        return newItems;
    });
  }, [items, user]);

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

  if (!user) {
      return (
          <div className="min-h-screen">
            {isLoading && <LoadingOverlay message={loadingMessage} />}
            <LoginScreen onSignIn={handleSignIn} isLoading={isLoading || !isGoogleClientReady} />
          </div>
      );
  }

  if (!items) {
    return <LoadingOverlay message="Loading your projects..." />;
  }

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {(isLoading || isSyncing) && <LoadingOverlay message={loadingMessage} />}
      <Header
        user={user}
        isSyncing={isSyncing}
        onSyncToDrive={handleSyncToDrive}
        onSignOut={handleSignOut}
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
        <p>Created for demonstration purposes. Data is stored locally in your browser.</p>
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
