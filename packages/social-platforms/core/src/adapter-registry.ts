import type { SocialPlatformAdapter } from '../../../platform-contracts/src';
export class AdapterRegistry {
  private readonly adapters: SocialPlatformAdapter[] = [];
  register(adapter: SocialPlatformAdapter): void {
    if (this.adapters.some((item) => item.platform === adapter.platform)) throw new Error(`Adapter already registered: ${adapter.platform}`);
    this.adapters.push(adapter);
  }
  resolve(url: string): SocialPlatformAdapter | undefined {
    const parsed = new URL(url);
    return this.adapters.find((adapter) => adapter.canHandle(parsed));
  }
  list(): string[] { return this.adapters.map((adapter) => adapter.platform); }
}
