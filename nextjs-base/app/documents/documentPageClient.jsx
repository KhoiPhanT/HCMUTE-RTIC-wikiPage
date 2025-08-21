"use client";

import { useState, useEffect } from 'react';
import DocumentBrowser from '../../components/DocumentBrowser';
import SearchInput from '../../components/SearchInput';
import { Tags } from 'lucide-react';
import { useAuth } from '../../components/contexts/auth-provider';

function getAccessToken() {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('accessToken');
  }
  return null;
}

export default function DocumentsPageClient() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [tagsQuery, setTagsQuery] = useState('');
  const [allFolders, setAllFolders] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [selectedFolderId, setSelectedFolderId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthLoading && isAuthenticated) {
      const token = getAccessToken();
      if (!token) {
        setError("Access token không hợp lệ. Vui lòng đăng nhập lại.");
        setIsLoading(false);
        return;
      }

      // Hàm đệ quy để fetch tất cả các thư mục con cháu
      const fetchDescendants = async (folderId) => {
        try {
          const response = await fetch(`https://api.hcmutertic.com/api/v1/folders/${folderId}`, {
            headers: { 'Authorization': `Bearer ${token}` },
          });

          if (!response.ok) {
            console.error(`Lỗi khi fetch con của thư mục ${folderId}`);
            return [];
          }

          const data = await response.json();
          const directChildren = (data.subFolder || []).map(sub => ({
            ...sub,
            parentId: folderId,
          }));

          if (directChildren.length === 0) {
            return []; // Điều kiện dừng đệ quy
          }

          const descendantPromises = directChildren.map(child => fetchDescendants(child.id));
          const descendantsOfChildren = await Promise.all(descendantPromises);

          return [...directChildren, ...descendantsOfChildren.flat()];
        } catch (err) {
            console.error(`Exception khi fetch con của thư mục ${folderId}:`, err);
            return [];
        }
      };

      // Hàm chính để khởi tạo việc fetch toàn bộ cây
      const fetchFullTree = async () => {
        setIsLoading(true);
        setError('');
        try {
          // Bước 1: Lấy các thư mục gốc
          const rootResponse = await fetch('https://api.hcmutertic.com/api/v1/folders?page=1&limit=10', {
            headers: { 'Authorization': `Bearer ${token}` },
          });
          if (!rootResponse.ok) throw new Error('Không thể lấy dữ liệu thư mục gốc.');
          
          const rootBody = await rootResponse.json();
          const rootFolders = (rootBody.data || rootBody || []).map(folder => ({
            ...folder,
            parentId: null,
          }));

          // Bước 2: Gọi đệ quy cho từng thư mục gốc để lấy hết con cháu
          const descendantPromises = rootFolders.map(root => fetchDescendants(root.id));
          const allDescendants = (await Promise.all(descendantPromises)).flat();

          // Bước 3: Gộp tất cả lại và cập nhật state
          setAllFolders([...rootFolders, ...allDescendants]);

        } catch (err) {
          setError(err.message);
        } finally {
          setIsLoading(false);
        }
      };
      
      fetchFullTree();
    }
  }, [isAuthenticated, isAuthLoading]);

  // Hàm này giờ chỉ cần lấy tài liệu, không cần lấy thư mục con nữa
  const handleSelectFolder = async (folderId) => {
    setSelectedFolderId(folderId);
    
    const cachedFolder = allFolders.find(f => f.id === folderId);
    if (cachedFolder && cachedFolder.documents) {
        setDocuments(cachedFolder.documents);
        return;
    }

    setIsLoading(true);
    setError('');
    const token = getAccessToken();
    if (!token) {
        setError("Phiên đăng nhập hết hạn.");
        setIsLoading(false);
        return;
    }

    try {
        const response = await fetch(`https://api.hcmutertic.com/api/v1/folders/${folderId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error(`Không thể tải tài liệu.`);
        const data = await response.json();
        
        const fetchedDocuments = data.documents || [];
        setDocuments(fetchedDocuments);

        // Cache lại tài liệu vào state allFolders
        setAllFolders(folders => folders.map(f => 
            f.id === folderId ? { ...f, documents: fetchedDocuments } : f
        ));
    } catch (err) {
        setError(err.message);
        setDocuments([]);
    } finally {
        setIsLoading(false);
    }
  };

  if (isAuthLoading) {
    return <div className="text-center p-10">Đang kiểm tra xác thực...</div>;
  }

  if (!isAuthenticated) {
    return <div className="text-center p-10">Vui lòng <strong className="text-blue-400">Đăng nhập</strong> để truy cập trang này.</div>;
  }
  
  return (
    <div className="mt-6">
      <div className="mt-6">
  <div className="flex flex-col md:flex-row gap-4 mb-8">
    {/* Tìm kiếm theo tên */}
    <div className="w-full md:w-1/2">
      <SearchInput 
        placeholder="Tìm kiếm theo tên tài liệu..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
    </div>

    {/* Tìm kiếm theo thẻ */}
    <div className="w-full md:w-1/2">
      <div className="relative flex items-center">
        <input
          type="text"
          placeholder="Tìm kiếm theo thẻ (VD:báo cáo, kế hoạch)"
          value={tagsQuery}
          onChange={(e) => setTagsQuery(e.target.value)}
          className="w-full py-1.5 pl-4 pr-10 text-sm border border-gray-700 rounded-lg 
                     bg-gray-800 text-gray-200 placeholder-gray-500
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="absolute right-3 pointer-events-none">
          <Tags className="text-gray-500" size={18} />
        </div>
      </div>
    </div>
  </div>
</div>


      <div className="bg-gray-950/50 border border-gray-800 rounded-xl p-4 sm:p-6 lg:p-8">
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
        {isLoading && allFolders.length === 0 ? (
            <p className="text-center">Đang tải toàn bộ cấu trúc thư mục...</p>
        ) : (
            <DocumentBrowser 
              folders={allFolders}
              documents={documents}
              selectedFolderId={selectedFolderId}
              onSelectFolder={handleSelectFolder}
              searchQuery={searchQuery}
              tagsQuery={tagsQuery}
              isLoading={isLoading && selectedFolderId !== null}
            />
        )}
      </div>
    </div>
  );
}