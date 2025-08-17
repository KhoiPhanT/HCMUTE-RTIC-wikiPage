const API_BASE = "https://api.hcmutertic.com/api/v1";

// Lấy tất cả sự kiện
export const getEvents = async () => {
  const res = await fetch(`${API_BASE}/events`);
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res.json();
};

// Lấy tất cả tag
export const getEventTags = async () => {
  const res = await fetch(`${API_BASE}/tags`);
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res.json();
};

// Lấy sự kiện theo tag
export const getEventsByTag = async (tagSlug: string) => {
  const res = await fetch(`${API_BASE}/events/tags/${tagSlug}`);
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res.json();
};

// Tạo mới 1 event
export const createEvent = async (eventData: Record<string, unknown>) => {
  const res = await fetch(`${API_BASE}/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(eventData),
  });
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res.json();
};

// Cập nhật 1 event (PATCH)
export const updateEvent = async (id: number, updateData: Record<string, unknown>) => {
  const res = await fetch(`${API_BASE}/events/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updateData),
  });
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res.json();
};

// Xoá 1 event
export const deleteEvent = async (id: number) => {
  const res = await fetch(`${API_BASE}/events/${id}`, { method: "DELETE" });
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  // DELETE thường trả 204 No Content
  return res.status === 204 ? null : res.json();
};

// Xoá 1 event-tag
export const removeEventTags = async (eventId: number, tagId: number) => {
  const res = await fetch(`${API_BASE}/events/${eventId}/tags/${tagId}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res.status === 204 ? null : res.json();
}; 
