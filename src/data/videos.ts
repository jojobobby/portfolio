import list from './videos.json';

// Every video the site shows, with its YouTube upload date. Oldest first.
// `by` marks a video from someone else's channel: embeds credit them, and it stays out of the
// video lists, which are my channel only.
export interface Video { id: string; title: string; date: string; by?: string }
const all: Video[] = [...list].sort((a, b) => a.date.localeCompare(b.date));
export const videos: Video[] = all.filter((v) => !v.by);
export const findVideo = (id: string) => all.find((v) => v.id === id);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2025-06-03" -> "Jun 2025" */
export const stamp = (date: string) => `${MONTHS[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`;
