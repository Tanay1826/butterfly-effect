import type { Request } from 'express';
import type { PlayerIdentity } from '../../src/game/engine/apiTypes';

export interface IdentityProvider {
  resolvePlayer(req: Request): PlayerIdentity | null;
}

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{4,64}$/;

export function sanitizeDisplayName(raw: unknown): string {
  if (typeof raw !== 'string') return 'Nature Friend';
  const cleaned = raw
    .replace(/[\r\n\t<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 28);
  return cleaned.length >= 2 ? cleaned : 'Nature Friend';
}

export class LocalIdentityProvider implements IdentityProvider {
  resolvePlayer(req: Request): PlayerIdentity | null {
    const rawId = req.header('x-player-id')?.trim();
    if (!rawId || !VALID_ID_REGEX.test(rawId)) {
      return null;
    }

    const rawName = req.header('x-player-name');
    const rawSource = req.header('x-identity-source')?.trim();

    const source: PlayerIdentity['source'] =
      rawSource === 'platform-simulated'
        ? 'platform-simulated'
        : rawSource === 'devvit-adapter'
          ? 'devvit-adapter'
          : 'local-session';

    const suffix = rawId.slice(-4).toUpperCase();
    const displayName = rawName
      ? sanitizeDisplayName(rawName)
      : `Keeper-${suffix}`;

    return {
      id: rawId,
      displayName,
      source,
    };
  }
}
