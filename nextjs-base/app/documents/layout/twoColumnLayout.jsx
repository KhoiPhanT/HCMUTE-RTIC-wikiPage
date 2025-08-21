export default function TwoColumnLayout({ leftColumn, rightColumn }) {
  return (
    // SỬ DỤNG CSS GRID ĐỂ ĐẢM BẢO VIỆC CHIA CỘT VÀ KHOẢNG CÁCH
    // - grid: Kích hoạt layout grid
    // - grid-cols-1 md:grid-cols-3: Trên mobile là 1 cột. Trên màn hình lớn hơn, chia thành 3 cột ảo.
    // - gap-8: Tạo khoảng cách 2rem (32px) giữa các cột.
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full min-h-[60vh]">
      
      {/* Cột bên trái */}
      {/* - col-span-1: Chiếm 1 trong 3 cột ảo */}
      {/* - Thêm đường kẻ phải để phân tách rõ ràng */}
      <div className="md:col-span-1 md:border-r md:border-gray-800 md:pr-8">
        {leftColumn}
      </div>

      {/* Cột bên phải */}
      {/* - col-span-1 md:col-span-2: Chiếm 1 cột trên mobile và 2 trong 3 cột ảo trên màn hình lớn */}
      <div className="md:col-span-2">
        {rightColumn}
      </div>

    </div>
  );
}