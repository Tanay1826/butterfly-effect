import type { PlayerIdentity } from '../../game/engine/apiTypes';

export type PresentationMode = 'full' | 'compact';

export interface CommunityContext {
  communityName: string;
  postId: string;
  isEmbedded: boolean;
  isSimulated: boolean;
  liveIntegrationVerified: boolean;
}

export interface ShareOutcome {
  method: 'clipboard' | 'fallback-preview';
  success: boolean;
}

export interface PlatformAdapter {
  readonly adapterName: string;
  getPlayerIdentity(): Promise<PlayerIdentity>;
  updateDisplayName(name: string): Promise<PlayerIdentity>;
  getCommunityContext(): CommunityContext;
  getInitialPresentationMode(): PresentationMode;
  shareResult(text: string): Promise<ShareOutcome>;
}
