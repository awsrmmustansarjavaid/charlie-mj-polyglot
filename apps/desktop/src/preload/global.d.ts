import type { PolyglotApi } from './index';

declare global {
  interface Window { polyglot: PolyglotApi }
}
export {};
