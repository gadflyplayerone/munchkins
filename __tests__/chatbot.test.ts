import { generateChatbotReply } from '@lib/chatbot';
import type { ChatMessage } from '@hooks/useChatMemory';

describe('generateChatbotReply', () => {
  const baseConversation: ChatMessage[] = [
    {
      id: 'user-1',
      role: 'user',
      content: 'gm munchkin',
      at: new Date().toISOString(),
    },
  ];

  it('returns an assistant role message', () => {
    const reply = generateChatbotReply(baseConversation);
    expect(reply.role).toBe('assistant');
    expect(reply.content.toLowerCase()).toContain('gm');
  });

  it('references the user input', () => {
    const reply = generateChatbotReply([
      ...baseConversation,
      {
        id: 'user-2',
        role: 'user',
        content: 'teach me alpha',
        at: new Date().toISOString(),
      },
    ]);
    expect(reply.content).toContain('teach me alpha');
  });
});
