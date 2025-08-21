import DocumentsPageClient from './documentPageClient';

// Không cần fetch dữ liệu ở đây nữa
export default function DocumentsPage() {
  return (
    // initialFolders sẽ được lấy ở client
    <DocumentsPageClient /> 
  );
}