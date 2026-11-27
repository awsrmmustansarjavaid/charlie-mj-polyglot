import type { CommentContent, PostContent } from '../../shared-types/src';
export function formatPostCopy(post: PostContent, comments: CommentContent[], options: { includeAuthors?: boolean; includeTimestamps?: boolean; plainText?: boolean } = {}): string {
  const lines = [`CHARLIE MJ POLYGLOT`, `Platform: ${post.platform}`, `Creator: ${post.creator ?? 'Unknown'}`, `URL: ${post.url}`, '', 'CAPTION', post.caption, '', 'HASHTAGS', post.hashtags.join(' '), '', `COMMENTS (${comments.length} accessible comments)`];
  comments.forEach((comment, index) => {
    const author = options.includeAuthors === false ? '' : `${comment.author ? `@${comment.author} — ` : ''}`;
    const timestamp = options.includeTimestamps && comment.timestamp ? ` [${comment.timestamp}]` : '';
    lines.push(`${index + 1}. ${author}${comment.text}${timestamp}`);
  });
  if (!options.plainText) lines.push('', 'Captured locally using Charlie MJ Polyglot');
  return lines.join('\n');
}
