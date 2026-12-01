import list from './videos.json';

// Every video the site shows, with its YouTube upload date. Oldest first.
// `by` marks a video from someone else's channel: its title is shown with "by <name>".
export interface Video { id: string; title: string; date: string; by?: string }
export const videos: Video[] = [...list]
  .sort((a, b) => a.date.localeCompare(b.date))
  .map((v: Video) => (v.by ? { ...v, title: `${v.title} by ${v.by}` } : v));
const raw: Video[] = list;
export const findVideo = (id: string) => raw.find((v) => v.id === id);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2025-06-03" -> "Jun 2025" */
export const stamp = (date: string) => `${MONTHS[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`;
