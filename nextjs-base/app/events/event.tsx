import axios from 'axios';

const API_BASE = 'https://api.hcmutertic.com/api/v1';

// get all event
export const getEvents = async () => {
  const res = await axios.get(`${API_BASE}/events`);
  return res.data;
};

//get new event
export const createEvent = async (eventData: { key: string }) => {
  const res = await axios.post(`${API_BASE}/events`, eventData);
  return res.data;
};

// get 1 event
export const getEventById = async (id: number) => {
  const res = await axios.get(`${API_BASE}/events/${id}`);
  return res.data;
};

// patch 1 event
export const updateEvent = async (id: number, updateData:  { key: string }) => {
  const res = await axios.patch(`${API_BASE}/events/${id}`, updateData);
  return res.data;
};

// deleted 1 event
export const deleteEvent = async (id: number) => {
  const res = await axios.delete(`${API_BASE}/events/${id}`);
  return res.data;
};


// Event user
export const getUserEvents = async () => {
  const res = await axios.get(`${API_BASE}/user/events`);
  return res.data;
};

// Event admin
export const getAdminEvents = async () => {
  const res = await axios.get(`${API_BASE}/admin/events`);
  //console.log(`admin:  ${res}`)
  return res.data;
};


// get tag 1 event
export const getEventTags = async (eventId: number) => {
  const res = await axios.get(`${API_BASE}/events/${eventId}/tags`);
  return res.data;
};

// post tag 1 event
export const addEventTags = async (eventId: number, tags: string[]) => {
  const res = await axios.post(`${API_BASE}/events/${eventId}/tags`, { tags });
  return res.data;
};

// delete tag 
export const removeEventTags = async (eventId: number, tags: string[]) => {
  const res = await axios.delete(`${API_BASE}/events/${eventId}/tags`, { data: { tags } });
  return res.data;
};

//LẤY EVENT THEO TAG SLUG
export const getEventsByTag = async (tagSlug: string) => {
  const res = await axios.get(`${API_BASE}/events/tags`, { params: { slug: tagSlug } });
  return res.data;
};

