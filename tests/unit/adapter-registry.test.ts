import { describe, expect, it } from 'vitest';
import { AdapterRegistry } from '../../packages/social-platforms/core/src/adapter-registry';
describe('AdapterRegistry',()=>{it('starts empty',()=>expect(new AdapterRegistry().list()).toEqual([]));});
