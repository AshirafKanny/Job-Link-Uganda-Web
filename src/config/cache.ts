/**
 * Cache tag shared by every cached public content read (src/data/cached.ts).
 * Any CMS change invalidates it (src/cms/hooks/revalidate.ts), so edits show
 * on the website straight away while the database can sleep in between.
 */
export const CONTENT_CACHE_TAG = 'cms-content'
