import React { useEffect, useState } from 'react';
import { PlaceholderPage } from '@/components/placeholder-page';
import { getEvents, getEventTags } from '@/app/events/event';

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
    <PlaceholderPage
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
