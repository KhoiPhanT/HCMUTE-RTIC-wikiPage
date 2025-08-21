"use client";

import { useState } from 'react'; // Bỏ `useEffect` đi vì không cần nữa
import { Folder, FolderOpen, ChevronRight, ChevronDown } from 'lucide-react';

// Component FolderItem không có gì thay đổi
const FolderItem = ({ folder, allFolders, onSelectFolder, selectedFolderId, onToggleFolder, openFolderIds, level }) => {
  const isSelected = selectedFolderId === folder.id;
  const isOpen = openFolderIds.includes(folder.id);
  
  const children = allFolders.filter(f => f.parentId === folder.id);
  const hasChildren = children.length > 0;

  const handleItemClick = () => {
    onSelectFolder(folder.id);
    if (hasChildren) {
      onToggleFolder(folder.id);
    }
  };

  return (
    <>
      <div
        onClick={handleItemClick}
        style={{ paddingLeft: `${level * 20 + 8}px` }}
        className={`flex items-center p-2 rounded-md cursor-pointer transition-colors duration-200 group
                  ${isSelected ? 'bg-blue-600/30 text-white' : 'hover:bg-gray-700/50 text-gray-300'}`}
      >
        {hasChildren ? (
          isOpen ? <ChevronDown size={18} className="mr-2 flex-shrink-0" /> : <ChevronRight size={18} className="mr-2 flex-shrink-0" />
        ) : (
          <span className="w-[18px] mr-2 flex-shrink-0"></span>
        )}
        {isSelected ? <FolderOpen size={20} className="mr-3 text-blue-400 flex-shrink-0" /> : <Folder size={20} className="mr-3 text-gray-500 group-hover:text-gray-300 flex-shrink-0" />}
        <span className="font-medium truncate">{folder.name}</span>
      </div>
      {isOpen && hasChildren && (
        <div className="mt-1">
          {children.map(child => (
            <FolderItem
              key={child.id}
              folder={child} 
              allFolders={allFolders}
              onSelectFolder={onSelectFolder} 
              selectedFolderId={selectedFolderId}
              onToggleFolder={onToggleFolder} 
              openFolderIds={openFolderIds}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </>
  );
};

export default function FolderTree({ folders, onSelectFolder, selectedFolderId }) {
  const [openFolderIds, setOpenFolderIds] = useState([]);

  // **THAY ĐỔI QUAN TRỌNG: XÓA BỎ HOÀN TOÀN KHỐI LỆNH `useEffect` Ở ĐÂY**
  /* useEffect(() => {
      // ... code cũ đã bị xóa ...
    }, [folders]);
  */

  const handleToggleFolder = (folderId) => {
    setOpenFolderIds(prevOpenIds =>
      prevOpenIds.includes(folderId)
        ? prevOpenIds.filter(id => id !== folderId)
        : [...prevOpenIds, folderId]
    );
  };
  
  const rootFolders = folders.filter(folder => folder.parentId === null);

  return (
    <div className="space-y-1">
      {rootFolders.map(folder => (
        <FolderItem 
            key={folder.id} 
            folder={folder} 
            allFolders={folders}
            onSelectFolder={onSelectFolder} 
            selectedFolderId={selectedFolderId}
            onToggleFolder={handleToggleFolder} 
            openFolderIds={openFolderIds}
            level={0}
        />
      ))}
    </div>
  );
}