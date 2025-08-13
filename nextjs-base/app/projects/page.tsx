import React from 'react';
import { PlaceholderPage } from '@/components/placeholder-page';

export default function ProjectsPage() {
  const features = [
    {
      icon: "",
      title: "Dự án nghiên cứu",
      description: "Các dự án nghiên cứu khoa học và công nghệ"
    },
    {
      icon: "", 
      title: "Sản phẩm công nghệ",
      description: "Các sản phẩm và giải pháp công nghệ"
    },
    {
      icon: "",
      title: "Dự án nổi bật", 
      description: "Những dự án tiêu biểu và thành công"
    }
  ];

  return (
    <PlaceholderPage
      title="Projects"
      description="Trang Projects đang được phát triển. Đây sẽ là nơi hiển thị các dự án và sản phẩm của HCMUTE-RTIC."
      icon="🚀"
      gradientFrom="from-blue-50"
      gradientTo="to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20"
      borderColor="border-blue-200 dark:border-blue-800"
      features={features}
    />
  );
}
