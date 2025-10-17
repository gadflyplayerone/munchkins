import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useMarketplace } from '@hooks/useMarketplace';
import { useChatMemory, ChatMessage } from '@hooks/useChatMemory';
import { generateChatbotReply } from '@lib/chatbot';

export default function ChatScreen() {
  const { nftId } = useLocalSearchParams<{ nftId: string }>();
  const appendMessage = useChatMemory((state) => state.appendMessage);
  const clearConversation = useChatMemory((state) => state.clearConversation);
  const conversation = useChatMemory((state) => state.messagesByNft[nftId ?? ''] ?? []);
  const { nft } = useMarketplace();
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  if (!nftId) {
    return (
      <SafeAreaView style={styles.root}>
        <Text style={styles.error}>No NFT context provided.</Text>
      </SafeAreaView>
    );
  }

  const handleSend = async () => {
    const trimmed = draft.trim();
    if (!trimmed) {
      return;
    }

    setSending(true);
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      at: new Date().toISOString(),
    };
    appendMessage(nftId, userMessage);
    setDraft('');

    const updatedConversation = [...conversation, userMessage];
    const reply = generateChatbotReply(updatedConversation);
    appendMessage(nftId, reply);
    setSending(false);
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={styles.flex}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Chatting with {nft.name}</Text>
          <Pressable style={styles.clear} onPress={() => clearConversation(nftId)}>
            <Text style={styles.clearText}>Clear Memory</Text>
          </Pressable>
        </View>
        <FlatList
          data={conversation}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messages}
          renderItem={({ item }) => (
            <View style={[styles.message, item.role === 'user' ? styles.user : styles.bot]}>
              <Text style={styles.messageRole}>{item.role.toUpperCase()}</Text>
              <Text style={styles.messageContent}>{item.content}</Text>
              <Text style={styles.messageMeta}>{new Date(item.at).toLocaleTimeString()}</Text>
            </View>
          )}
        />
        <View style={styles.composer}>
          <TextInput
            style={styles.input}
            placeholder="Teach your munchkin some new lore..."
            placeholderTextColor="#b6a0e5"
            value={draft}
            onChangeText={setDraft}
            multiline
          />
          <Pressable
            style={[styles.send, sending && styles.sendDisabled]}
            onPress={handleSend}
            disabled={sending}
          >
            <Text style={styles.sendText}>{sending ? 'Thinking…' : 'Send'}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#050505',
  },
  flex: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: '#fdfdfd',
    fontSize: 20,
    fontWeight: '700',
  },
  clear: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#7c3aed',
  },
  clearText: {
    color: '#cbb8ff',
    fontSize: 12,
    fontWeight: '600',
  },
  messages: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  message: {
    borderRadius: 18,
    padding: 12,
    gap: 6,
  },
  user: {
    alignSelf: 'flex-end',
    backgroundColor: '#4c1d95',
    maxWidth: '80%',
  },
  bot: {
    alignSelf: 'flex-start',
    backgroundColor: '#1f2937',
    borderWidth: 1,
    borderColor: '#7c3aed',
    maxWidth: '86%',
  },
  messageRole: {
    color: '#a688d8',
    fontSize: 10,
    letterSpacing: 1,
  },
  messageContent: {
    color: '#fdfdfd',
    fontSize: 14,
  },
  messageMeta: {
    color: '#8876c6',
    fontSize: 10,
    textAlign: 'right',
  },
  composer: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.4)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#fdfdfd',
    backgroundColor: '#100620',
  },
  send: {
    backgroundColor: '#7c3aed',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
  },
  sendDisabled: {
    backgroundColor: '#4338ca',
  },
  sendText: {
    color: '#fdfdfd',
    fontWeight: '700',
  },
  error: {
    color: '#f87171',
    textAlign: 'center',
    marginTop: 48,
  },
});
