import config from '@/keystatic';

/**
 * The content admin edits files on disk in development. In production it only
 * runs in GitHub mode, so a deployed site never exposes a local-mode admin.
 */
export const adminEnabled = process.env.NODE_ENV !== 'production' || config.storage.kind !== 'local';
