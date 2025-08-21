"use client";

import { useMemo } from 'react';
import FolderTree from './FolderTree';
import DocumentList from './DocumentList';
import TwoColumnLayout from '../app/documents/layout/twoColumnLayout.jsx';

export default function DocumentBrowser({ folders, documents, selectedFolderId, onSelectFolder, searchQuery, tagsQuery, isLoading }) {

  const filteredDocuments = useMemo(() => {
    let result = documents;

    if (searchQuery) {
      result = result.filter(doc =>
        doc.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (tagsQuery) {
        const lowercasedTagsQuery = tagsQuery.toLowerCase();
        result = result.filter(doc => 
            doc.tags && doc.tags.some(tag => tag.toLowerCase().includes(lowercasedTagsQuery))
        );
    }

    return result;
  }, [searchQuery, tagsQuery, documents]);

  const getFolderPath = () => {
    if (!selectedFolderId) return "Hãy chọn một thư mục để xem tài liệu";
    const currentFolder = folders.find(f => f.id === selectedFolderId);
    return currentFolder ? currentFolder.name : "Đang tải...";
  };

  const leftColumnContent = (
    <>
      <h2 className="text-lg font-semibold mb-3 text-gray-300">Thư mục</h2>
      <div className="p-2 -ml-2">
        <FolderTree 
          folders={folders} 
          onSelectFolder={onSelectFolder}
          selectedFolderId={selectedFolderId}
        />
      </div>
    </>
  );

  const rightColumnContent = (
    <>
      <div className="mb-6 h-12">
          <h2 className="text-xl font-semibold text-white truncate">{getFolderPath()}</h2>
          {!isLoading && selectedFolderId && (
            <p className="text-gray-400">{filteredDocuments.length} tài liệu được tìm thấy</p>
          )}
      </div>
      {isLoading ? <p>Đang tải tài liệu...</p> : <DocumentList documents={filteredDocuments} />}
    </>
  );

  return (
    <TwoColumnLayout 
      leftColumn={leftColumnContent}
      rightColumn={rightColumnContent}
    />
  );
}