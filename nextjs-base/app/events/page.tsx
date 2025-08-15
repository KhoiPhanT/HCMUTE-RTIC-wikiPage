"use client";

import React from 'react';

import { PlaceholderEvent } from '@/components/placeholder-event';

export default function EventsPage() {
  const features = [
    {
      icon: "🎓",
      title: "Workshop & Seminar",
      description: "Các buổi workshop và seminar chuyên môn"
    },
    {
      icon: "🏆",
      title: "Cuộc thi & Hackathon",
      description: "Các cuộc thi lập trình và hackathon"
    },
    {
      icon: "🤝",
      title: "Gặp gỡ & Networking",
      description: "Sự kiện gặp gỡ và networking"
    }
  ];

  

  return (
    
    <PlaceholderEvent
      title="Events"
      description="Trang Events đang được phát triển. Đây sẽ là nơi thông báo các sự kiện, workshop và hoạt động của RTIC."
      icon="🎉"
      gradientFrom="from-purple-50"
      gradientTo="to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20"
      borderColor="border-purple-200 dark:border-purple-800"
      features={features}
    />
  );
}
