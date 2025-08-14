"use client";
import { getEvents, getEventTags } from '@/app/events/event';
import React, { useEffect, useState } from 'react';



interface PlaceholderPageProps {
  title: string;
  description: string;
  icon: string;
  gradientFrom: string;
  gradientTo: string;
  borderColor: string;
  features?: Array<{
    icon: string;
    title: string;
    description: string;
  }>;
}

interface EventData {
  id: number;
  title: string;
  slug: string;
  content: string;
  location: string;
  start_time: string | null;
  end_time?: string | null;
  status?: string;
  cover_image_url?: string;
  facebook_event_url?: string | null;
}


export function PlaceholderPage({
  title,
  description,
  icon,
  gradientFrom,
  gradientTo,
  borderColor,
  features = []
}: PlaceholderPageProps) {
  
  const [events, setEvents] = useState<EventData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const eventsData = await getEvents();
        //console.log(eventsData)

        // Lấy tags cho từng event
        const eventsWithTags = await Promise.all(
          eventsData.map(async (event: any) => {
            try {
              const tags = await getEventTags(event.id);
              //console.log(tags)
              return { ...event, tags };
            } catch {
              return { ...event, tags: [] };
            }
          })
        );
        console.log(eventsWithTags);

        setEvents(eventsWithTags);
      } catch (err) {
        console.error('Lỗi khi gọi API:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);
  const [showAll, setShowAll] = useState(false);
  const displayedEvents = showAll ? events : events.slice(0, 3);
  return (
    <div className="container mx-auto py-16">
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="space-y-6">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">
            {title}
          </h1>
          
          <div className="max-w-2xl mx-auto">
            <div className={`bg-gradient-to-r ${gradientFrom} ${gradientTo} rounded-lg p-8 border ${borderColor}`}>
              <div className="text-6xl mb-4">{icon}</div>
              {/* ✅ Dữ liệu API */}
              {loading ? (
                <p className="text-gray-600 dark:text-gray-400">⏳ Đang tải dữ liệu...</p>
              ) : (
                <div>
                  <ul className="text-left">
                    {displayedEvents.map((event) => (
                      <li key={event.id} className="mb-4">
                        <strong>{event.title}</strong> - {event.content}
                        <br />
                        <span className="text-sm text-gray-500">
                          Ngày: {event.start_time ? new Date(event.start_time).toLocaleDateString() : "Không có ngày"}
                        </span>
                        <br />
                        <span className="text-sm text-gray-500">
                          Địa điểm: {event.location || "Chưa xác định"}
                        </span>
                        <br />
                        <span className="text-sm text-gray-500">
                          Trạng thái: {event.status || "Không rõ"}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {!showAll && events.length > 3 && (
                    <button
                      onClick={() => setShowAll(true)}
                      className="text-blue-500 underline mt-2"
                    >
                      Xem thêm
                    </button>
                  )}
                </div>

                
              )}
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                {description}
              </p>
            </div>
          </div>
          
          {features.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 max-w-4xl mx-auto">
              {features.map((feature, index) => (
                <div 
                  key={index}
                  className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm"
                >
                  <div className="text-3xl mb-3">{feature.icon}</div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          )}
          
          <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-sm text-blue-700 dark:text-blue-300">
              💡 <strong>Gợi ý:</strong> Trang này đang chờ được phát triển. 
              Bạn có thể bắt đầu code các tính năng cho trang {title.toLowerCase()} ngay tại đây!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
