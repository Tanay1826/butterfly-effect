import type { PlayerIdentity } from '../../game/engine/apiTypes';
import type {
  CommunityContext,
  PlatformAdapter,
  PresentationMode,
  ShareOutcome,
} from '../interfaces/PlatformAdapter';

const STORAGE_PLAYER_ID = 'butterfly_effect_player_id';
const STORAGE_PLAYER_NAME = 'butterfly_effect_player_name';

function safeGetLocalStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetLocalStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Embedded webviews may restrict storage; continue cleanly in memory.
  }
}

function generateLocalId(): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `player_${rand}`;
}

export class LocalPlatformAdapter implements PlatformAdapter {
  readonly adapterName = 'LocalSimulatedPlatformAdapter';
  private memoryPlayerId: string | null = null;
  private memoryDisplayName: string | null = null;

  async getPlayerIdentity(): Promise<PlayerIdentity> {
    let id = safeGetLocalStorage(STORAGE_PLAYER_ID) ?? this.memoryPlayerId;
    if (!id) {
      id = generateLocalId();
      this.memoryPlayerId = id;
      safeSetLocalStorage(STORAGE_PLAYER_ID, id);
    }

    let displayName =
      safeGetLocalStorage(STORAGE_PLAYER_NAME) ?? this.memoryDisplayName;
    if (!displayName) {
      const suffix = id.slice(-4).toUpperCase();
      displayName = `Keeper-${suffix}`;
      this.memoryDisplayName = displayName;
      safeSetLocalStorage(STORAGE_PLAYER_NAME, displayName);
    }

    return {
      id,
      displayName,
      source: 'platform-simulated',
    };
  }

  async updateDisplayName(name: string): Promise<PlayerIdentity> {
    const identity = await this.getPlayerIdentity();
    const cleaned = name.trim().slice(0, 28) || identity.displayName;
    this.memoryDisplayName = cleaned;
    safeSetLocalStorage(STORAGE_PLAYER_NAME, cleaned);
    return {
      ...identity,
      displayName: cleaned,
    };
  }

  getCommunityContext(): CommunityContext {
    const communityName =
      import.meta.env.VITE_SIMULATED_COMMUNITY_NAME || 'ButterflyGrove';
    return {
      communityName,
      postId: 'local-interactive-post-preview',
      isEmbedded:
        typeof window !== 'undefined' && window.self !== window.top,
      isSimulated: true,
      liveIntegrationVerified: false,
    };
  }

  getInitialPresentationMode(): PresentationMode {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qMode = params.get('mode');
      if (qMode === 'compact' || qMode === 'full') {
        return qMode;
      }
    }
    const envMode = import.meta.env.VITE_DEFAULT_PRESENTATION_MODE;
    return envMode === 'compact' ? 'compact' : 'full';
  }

  async shareResult(text: string): Promise<ShareOutcome> {
    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function'
      ) {
        await navigator.clipboard.writeText(text);
        return { method: 'clipboard', success: true };
      }
    } catch {
      // Fallback handled by UI copy box
    }
    return { method: 'fallback-preview', success: false };
  }
}
