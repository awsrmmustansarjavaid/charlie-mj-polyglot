import { describe, expect, it } from 'vitest';
import { toMarkdown } from '../../packages/export/src/markdown';
import { toTxt } from '../../packages/export/src/txt';
const doc={title:'Test Post',platform:'instagram',creator:'demo',url:'https://instagram.com/p/example',caption:'Hello world',hashtags:['#hello'],comments:[{author:'user1',text:'Nice post'}]};
describe('export formatting',()=>{it('formats markdown with caption and comments',()=>{const out=toMarkdown(doc);expect(out).toContain('## Caption');expect(out).toContain('@user1');});it('formats UTF-8 text content without dropping RTL characters',()=>{const out=toTxt({...doc,caption:'سلام دنیا'});expect(out).toContain('سلام دنیا');});});
