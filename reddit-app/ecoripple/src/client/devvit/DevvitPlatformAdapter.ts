import { context, showToast } from '@devvit/web/client';
import type { PlayerIdentity } from '../game/game/engine/apiTypes';
import type {
  CommunityContext,
  PlatformAdapter,
  PresentationMode,
  ShareOutcome,
} from '../game/platform/interfaces/PlatformAdapter';

export class DevvitPlatformAdapter implements PlatformAdapter {
  readonly adapterName = 'DevvitWebPlatformAdapter';
  private customDisplayName: string | null = null;

  async getPlayerIdentity(): Promise<PlayerIdentity> {
    const id = context.userId ?? 'anonymous';
    const displayName =
      this.customDisplayName ?? context.username ?? 'Nature Friend';

    return {
      id,
      displayName,
      source: 'devvit-adapter',
    };
  }

  async updateDisplayName(name: string): Promise<PlayerIdentity> {
    const identity = await this.getPlayerIdentity();
    const cleaned = name.trim().slice(0, 28) || identity.displayName;
    this.customDisplayName = cleaned;
    return {
      ...identity,
      displayName: cleaned,
    };
  }

  getCommunityContext(): CommunityContext {
    return {
      communityName: context.subredditName ?? 'ecoripple',
      postId: context.postId ?? 'devvit-post',
      isEmbedded: true,
      isSimulated: false,
      liveIntegrationVerified: true,
    };
  }

  getInitialPresentationMode(): PresentationMode {
    return 'full';
  }

  async shareResult(text: string): Promise<ShareOutcome> {
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function'
      ) {
        await navigator.clipboard.writeText(text);
        showToast('Result copied to clipboard!');
        return { method: 'clipboard', success: true };
      }
    } catch {
      // Fallback handled by UI copy box
    }
    return { method: 'fallback-preview', success: false };
  }
}
