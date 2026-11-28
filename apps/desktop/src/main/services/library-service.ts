import { clipboard, ipcMain } from 'electron';
import { z } from 'zod';
import { deleteLibraryPost, listLibraryPosts, saveLibraryPost } from './database-service';

const PostSchema = z.object({
  id: z.string().min(1).max(120), platform: z.string().max(40), url: z.string().max(2000), creator: z.string().max(200).optional(),
  caption: z.string().max(100_000), capturedAt: z.string().max(60),
  comments: z.array(z.object({ author: z.string().max(200).optional(), text: z.string().max(50_000) })).max(20_000),
  extra: z.record(z.string(), z.unknown()),
});

export function registerLibraryIpc(): void {
  ipcMain.handle('library:save-post', (_e, raw: unknown) => { saveLibraryPost(PostSchema.parse(raw)); return true; });
  ipcMain.handle('library:list', (_e, q: unknown) => listLibraryPosts(typeof q === 'string' ? q.slice(0, 200) : undefined));
  ipcMain.handle('library:delete', (_e, id: unknown) => { deleteLibraryPost(z.string().min(1).max(120).parse(id)); return true; });
  // Writing is explicit and user-initiated; the app never reads the clipboard.
  ipcMain.handle('clipboard:write-text', (_e, text: unknown) => { clipboard.writeText(z.string().max(5_000_000).parse(text)); return true; });
}
