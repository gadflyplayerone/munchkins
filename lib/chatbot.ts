import type { ChatMessage } from '@hooks/useChatMemory';

const personalityAnchors = [
  'gritty wisdom',
  'deadpan humor',
  'solana maxxie energy',
];

const deriveTone = (messages: ChatMessage[]) => {
  const joined = messages.map((msg) => msg.content.toLowerCase()).join(' ');
  if (joined.includes('floor')) {
    return 'The floor is just an idea. Real conviction lives in conversation.';
  }
  if (joined.includes('gm')) {
    return 'gm. keep the vibes neon, keep the bids spicier.';
  }
  if (joined.includes('ai')) {
    return 'I learn from every whisper; tune me, trade me, teach me.';
  }
  if (joined.includes('bear')) {
    return 'Bear markets forge legends; you already smell like smoke and focus.';
  }
  return 'Ask sharper, breathe deeper, and I might drop alpha.';
};

export const generateChatbotReply = (conversation: ChatMessage[]): ChatMessage => {
  const tone = deriveTone(conversation);
  const last = conversation[conversation.length - 1];
  const personality = personalityAnchors[conversation.length % personalityAnchors.length];
  const content = `${tone} You said "${last.content}". I file that memory under ${personality}.`;

  return {
    id: `assistant-${Date.now()}`,
    role: 'assistant',
    content,
    at: new Date().toISOString(),
  };
};
