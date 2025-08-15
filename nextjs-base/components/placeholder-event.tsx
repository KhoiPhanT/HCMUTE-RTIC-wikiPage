"use client";

import React, { useEffect, useState } from 'react';
import { getEvents, getEventTags} from '@/app/events/event';
import '@/app/events/event.css'

interface PlaceholderPageProps {
  title: string;
  description: string;
  icon: string;
  gradientFrom: string;
  gradientTo: string;
  borderColor: string;
  tagSlug?: string; // thêm prop này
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
  tags?: string[];
}

export function PlaceholderEvent({
  title,
  icon,
}: PlaceholderPageProps) {

  const [selectedSlug, setSelectedSlug] = useState<string[]>([]);
  const [events, setEvents] = useState<EventData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
  const fetchEvents = async () => {
    try {
      const eventsData = await getEvents();
      console.log(eventsData)

      const eventsWithTags = await Promise.all(
        eventsData.map(async (event: any) => {
          try {
            const tags = await getEventTags(event.id);
            return { ...event, tags };
          } catch {
            return { ...event, tags: [] };
          }
        })
      );

      setEvents(eventsWithTags);
    } catch (err) {
      console.error('Lỗi khi gọi API:', err);
    } finally {
      setLoading(false);
    }
  };
  fetchEvents();
}, []);

const filteredEvents = selectedSlug.length > 0
  ? events.filter((event) => selectedSlug.includes(event.slug))
  : events;


const displayedEvents = showAll ? filteredEvents : filteredEvents.slice(0, 6);


  
  return (
    <div className="container mx-auto py-16 pb-44">
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center ">
        <div className="space-y-6  relative">

          <div className="flex justify-center items-center space-x-4 mb-60">
            <h1 className="text-6xl font-extrabold relative text-cyan-400 dark:text-cyan-500
                          tracking-wider animate-glow-slow">
              {title}
              <span className="absolute top-0 left-0 text-pink-500 dark:text-pink-400 opacity-50 animate-glitch-slow">
                {title}
              </span>
              <span className="absolute top-0 left-0 text-yellow-400 dark:text-yellow-300 opacity-50 animate-glitch-slower">
                {title}
              </span>
            </h1>
            <div className="text-7xl mb-0 animate-bounce-slow">{icon}</div>
          </div>

          <div className="flex gap-4 mb-6 absolute left-0 top-40">
            <button
              onClick={() => setSelectedSlug([])}
              className={`px-4 py-2 rounded-lg text-white font-semibold 
                ${JSON.stringify(selectedSlug) === JSON.stringify([]) 
                  ? 'bg-gray-400' 
                  : 'bg-gray-700 hover:bg-gray-500'}`}
            >
              Tất cả
            </button>

            <button
              onClick={() => setSelectedSlug(["workshop-web", "hoi-thao-ai", "seminar-security"])}
              className={`px-4 py-2 rounded-lg text-white font-semibold 
                          ${JSON.stringify(selectedSlug) === JSON.stringify(["workshop-web", "hoi-thao-ai", "seminar-security"])
                            ?  'bg-gray-400' : 'bg-gray-700 hover:bg-gray-500'}`}
            >
              Workshop & Seminar
            </button>

            <button
              onClick={() => setSelectedSlug(["hackathon-2025"])}
              className={`px-4 py-2 rounded-lg text-white font-semibold 
                          ${JSON.stringify(selectedSlug) === JSON.stringify(["hackathon-2025"])
                            ?  'bg-gray-400' : 'bg-gray-700 hover:bg-gray-500'}`}
            >
              Cuộc thi & Hackathon
            </button>

            <button
              onClick={() => setSelectedSlug(["gap-mat-dev", "hoi-thao-ai"])}
              className={`px-4 py-2 rounded-lg text-white font-semibold 
                          ${JSON.stringify(selectedSlug) === JSON.stringify(["gap-mat-dev", "hoi-thao-ai"])
                            ?  'bg-gray-400' : 'bg-gray-700 hover:bg-gray-500'}`}
            >
              Gặp gỡ & Networking
            </button>
          </div>


          
          <div className="max-w-7xl mx-auto ">
            <div >
              {/* ✅ Dữ liệu API */}
              {loading ? (
                <p className="text-gray-600 dark:text-gray-400">⏳ Đang tải dữ liệu...</p>
              ) : (
                <div >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left mt-44">

                    {displayedEvents.map((event) => (
                      <div key={event.id} className="mb-4">
                        <div className="flex gap-4 p-6 bg-[#1f0c1b] min-h-full rounded-2xl group">
                          
                          {/* Image */}
                          <div className="relative w-24 h-36 md:w-28 md:h-28 flex-shrink-0 flex items-center justify-center">
                            <div className="rounded-2xl overflow-hidden transform rotate-3 group-hover:rotate-0 transition-transform duration-500 w-full h-full flex items-center justify-center">
                              <img
                                src="https://logico.com.vn/upload_images/images/2023/02/28/tri-tue-nhan-tao-ai-la-gi-1.jpg"
                                alt={event.title}
                                className="object-cover max-w-full max-h-full"
                              />
                            </div>

                            {/* Icon hồng giữ nguyên vị trí góc trên phải */}
                            <div className="absolute top-0 -right-2 w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                              <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
                            </div>
                          </div>


                          {/* Content */}
                          <div className="flex-1 min-w-0 top--4">
                            <div className="mb-3">
                              <div className="mb-3">
                                {/* Status */}
                                <span className="inline-block px-2 py-1 rounded-lg bg-purple-500/20 text-purple-300 text-xs font-medium mb-2 ml-2">
                                  {event.status || "Không rõ"}
                                </span>
                                
                              </div>
                              
                              {/* Title */}
                              <a href={event.facebook_event_url || "https://www.facebook.com/andy.anh17405?locale=vi_VN"} target="_blank" rel="noopener noreferrer">
                                <h4 className="font-nacelle text-lg font-bold text-gray-100 leading-tight group-hover:text-purple-200 transition-colors duration-300" >
                                  {event.title}
                                </h4>
                              </a>
                            </div>

                            {/* Content */}
                            <p className="text-gray-400 text-sm leading-relaxed mb-3">
                              {event.content}
                            </p>

                            {/* Date & Location */}
                            <div className="flex flex-col text-xs text-gray-500 space-y-1">
                              <span>
                                Ngày:{" "}
                                {event.start_time
                                  ? new Date(event.start_time).toLocaleDateString()
                                  : "Không có ngày"}
                              </span>
                              <span>Địa điểm: {event.location || "Chưa xác định"}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>


                  {!showAll && events.length > 6 && (
                    <button
                      onClick={() => setShowAll(true)}
                      className="text-blue-500 underline mt-2 mt-10"
                    >
                      Xem thêm
                    </button>
                  )}
                </div>

              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
