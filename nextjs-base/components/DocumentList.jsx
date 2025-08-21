import { FileText, FileX2 } from 'lucide-react';

export default function DocumentList({ documents }) {
  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-10 bg-gray-800/50 rounded-lg">
        <FileX2 size={48} className="text-gray-600 mb-4" />
        <h3 className="text-lg font-semibold text-gray-400">Không tìm thấy tài liệu</h3>
        <p className="text-gray-500">Vui lòng thử tìm kiếm với từ khóa khác hoặc chọn một thư mục khác.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {documents.map(doc => (
        <div key={doc.id} className="bg-gray-800 p-4 rounded-lg flex items-center space-x-4
                                  hover:bg-gray-700/80 hover:shadow-lg transition-all duration-200 cursor-pointer">
          <FileText size={32} className="text-blue-400 flex-shrink-0" />
          <div className="overflow-hidden">
            <h4 className="text-md font-semibold text-white truncate" title={doc.title}>
              {doc.title}
            </h4>
            <p className="text-sm text-gray-400">ID: {doc.id}</p>
          </div>
        </div>
      ))}
    </div>
  );
}