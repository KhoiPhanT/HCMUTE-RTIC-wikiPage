
const API_BASE = 'https://api.hcmutertic.com/api/v1';

// get all event
export const getEvents = async () => {
  const res = await fetch(`${API_BASE}/events`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res.json();
};

//post event
export const createEvent = async (eventData: { key: string }) => {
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

// get 1 event
export const getEventById = async (id: number) => {
  const res = await fetch(`${API_BASE}/events/${id}`);
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }

  return res.json();
};

// patch 1 event
export const updateEvent = async (id: number, updateData: { key: string }) => {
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

// deleted 1 event
export const deleteEvent = async (id: number) => {
  const res = await fetch(`${API_BASE}/events/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }

  return res.json();
};


// Event user
export const getUserEvents = async () => {
  const res = await fetch(`${API_BASE}/user/events`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res.json();
};

// Event admin
export const getAdminEvents = async () => {
  const res = await fetch(`${API_BASE}/admin/events`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    }
  });
  //console.log(`admin:  ${res}`)
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res.json();
};


// get tag 1 event
export const getEventTags = async (eventId: number) => {
  const res = await fetch(`${API_BASE}/events/${eventId}/tags`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    }
  });
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res.json();
};

// post tag 1 event
export const addEventTags = async (eventId: number, tags: string[]) => {
  const res = await fetch(`${API_BASE}/events/${eventId}/tags`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(tags),
  });
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res.json();
};

// delete tag 
export const removeEventTags = async (eventId: number, tags: string[]) => {
  const res = await fetch(`${API_BASE}/events/${eventId}/tags`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ tags }), // truyền danh sách tags cần xóa
  });
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res.json();
};


//LẤY EVENT THEO TAG SLUG
export const getEventsByTag = async (tagSlug: string) => {
  const res = await fetch(`${API_BASE}/events/tags?slug=${encodeURIComponent(tagSlug)}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  return res.json();
};


