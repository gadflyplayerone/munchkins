import { act } from '@testing-library/react-native';
import { useChatMemory } from '@hooks/useChatMemory';

describe('useChatMemory store', () => {
  beforeEach(() => {
    act(() => {
      useChatMemory.getState().clearConversation('munchkin-001');
    });
  });

  it('appends messages per NFT id', () => {
    act(() => {
      useChatMemory
        .getState()
        .appendMessage('munchkin-001', {
          id: 'user-1',
          role: 'user',
          content: 'hello',
          at: new Date().toISOString(),
        });
    });

    const state = useChatMemory.getState();
    expect(state.messagesByNft['munchkin-001']).toHaveLength(1);
  });

  it('clears a conversation', () => {
    act(() => {
      useChatMemory
        .getState()
        .appendMessage('munchkin-001', {
          id: 'user-1',
          role: 'user',
          content: 'hello',
          at: new Date().toISOString(),
        });
    });

    act(() => {
      useChatMemory.getState().clearConversation('munchkin-001');
    });

    const state = useChatMemory.getState();
    expect(state.messagesByNft['munchkin-001']).toBeUndefined();
  });
});
