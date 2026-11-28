import { type ExportDocument, type ExportOptions, resolveOptions } from './model';

/** Round-trippable structured archive. */
export function toJson(doc: ExportDocument, partial?: Partial<ExportOptions>): string {
  const o = resolveOptions(partial);
  const payload = {
    schema: 'charlie-mj-polyglot/export@1',
    exportedAt: new Date().toISOString(),
    ...doc,
    hashtags: o.includeHashtags ? doc.hashtags : undefined,
    comments: doc.comments?.map((c) => ({
      text: c.text,
      author: o.includeAuthors ? c.author : undefined,
      timestamp: o.includeTimestamps ? c.timestamp : undefined,
    })),
    platform: o.includeMetadata ? doc.platform : undefined,
    url: o.includeMetadata ? doc.url : undefined,
    creator: o.includeMetadata ? doc.creator : undefined,
    capturedAt: o.includeMetadata ? doc.capturedAt : undefined,
  };
  return JSON.stringify(payload, null, 2) + '\n';
}
