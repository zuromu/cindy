import { describe, expect, it } from 'vitest';
import { contextSnapshotForEvent } from '../sessionContextSnapshot.js';
import type { AgentEvent } from '@cindy/maker-core';

describe('contextSnapshotForEvent', () => {
  const session = {
    agentKind: 'pi' as const,
    instanceId: 'session-1',
    getTurnGeneration: () => 3,
  };

  it('ignores a Pi Done status with unknown context usage', () => {
    const event = {
      type: 'status',
      source: 'pi',
      sessionInstanceId: 'session-1',
      sessionTurnGeneration: 3,
      turnScope: 'foreground',
      data: { isRunning: false, status: 'Done', contextTokens: 0, contextWindow: 200000 },
    } as unknown as AgentEvent;

    expect(contextSnapshotForEvent(session, event)).toBeNull();
  });

  it('records a Pi Done status with known context usage', () => {
    const event = {
      type: 'status',
      source: 'pi',
      sessionInstanceId: 'session-1',
      sessionTurnGeneration: 3,
      turnScope: 'foreground',
      data: { isRunning: false, status: 'Done', contextTokens: 6000, contextWindow: 200000 },
    } as unknown as AgentEvent;

    expect(contextSnapshotForEvent(session, event)).toEqual({
      contextTokens: 6000,
      contextWindow: 200000,
    });
  });

  it('keeps an authoritative compaction snapshot even when it reports zero tokens', () => {
    const event = {
      type: 'status',
      source: 'pi',
      sessionInstanceId: 'session-1',
      sessionTurnGeneration: 3,
      turnScope: 'foreground',
      data: {
        isRunning: true,
        status: 'Working…',
        contextTokens: 0,
        contextWindow: 200000,
        contextSnapshotAuthoritative: true,
      },
    } as unknown as AgentEvent;

    expect(contextSnapshotForEvent(session, event)).toEqual({
      contextTokens: 0,
      contextWindow: 200000,
    });
  });
});
