import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar as RNStatusBar,
  StyleSheet,
  View,
} from 'react-native';
import {
  Button,
  Card,
  Dialog,
  IconButton,
  Portal,
  Surface,
  Searchbar,
  Text,
  TextInput,
} from 'react-native-paper';

type QAItem = {
  id: string;
  question: string;
  answer: string;
  createdAt?: number;
};

const STORAGE_KEY = '@sarah_workspace_qa';

export default function QAScreen() {
  const [qaList, setQaList] = useState<QAItem[]>([]);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [itemPendingDelete, setItemPendingDelete] = useState<QAItem | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadQA = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          setQaList(JSON.parse(saved) as QAItem[]);
        }
      } catch (error) {
        console.error('Failed to load Q&A.', error);
      } finally {
        setIsLoaded(true);
      }
    };
    loadQA();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(qaList)).catch((error) =>
      console.error('Failed to save Q&A.', error)
    );
  }, [isLoaded, qaList]);

  const saveQA = () => {
    const trimmedQ = question.trim();
    const trimmedA = answer.trim();

    if (!trimmedQ || !trimmedA) return;

    if (editingId) {
      setQaList((current) =>
        current.map((item) =>
          item.id === editingId ? { ...item, question: trimmedQ, answer: trimmedA } : item
        )
      );
      setEditingId(null);
    } else {
      setQaList((current) => [
        {
          id: Date.now().toString(),
          question: trimmedQ,
          answer: trimmedA,
          createdAt: Date.now(),
        },
        ...current,
      ]);
    }

    setQuestion('');
    setAnswer('');
  };

  const toggleReveal = (id: string) => {
    const next = new Set(revealedIds);
    if (next.has(id)) next.delete(id); else next.add(id);
    setRevealedIds(next);
  };

  const deleteQA = (id: string) => {
    setQaList((current) => current.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setQuestion('');
      setAnswer('');
    }
    setItemPendingDelete(null);
  };

  const startEditing = (item: QAItem) => {
    setEditingId(item.id);
    setQuestion(item.question);
    setAnswer(item.answer);
  };

  const filteredList = qaList.filter(
    (item) =>
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView
        style={styles.keyboardWrapper}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.header}>
          <Text variant="headlineMedium" style={styles.headerTitle}>Q&A Session</Text>
          <Text variant="bodyMedium" style={styles.headerSubtitle}>Keep track of your important questions.</Text>
        </View>

        <Surface style={styles.composer} elevation={3}>
          <TextInput
            mode="outlined"
            label="Question"
            value={question}
            onChangeText={setQuestion}
            style={styles.input}
          />
          <TextInput
            mode="outlined"
            label="Answer"
            value={answer}
            onChangeText={setAnswer}
            multiline
            style={[styles.input, { marginTop: 8 }]}
          />
          <View style={styles.actionRow}>
            <Button mode="contained" onPress={saveQA} style={styles.primaryButton}>
              {editingId ? 'Update' : 'Add Pair'}
            </Button>
            {editingId && (
              <Button mode="outlined" onPress={() => { setEditingId(null); setQuestion(''); setAnswer(''); }}>
                Cancel
              </Button>
            )}
          </View>
        </Surface>

        <Searchbar
          placeholder="Search questions or answers..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
          elevation={1}
        />

        <FlatList
          data={filteredList}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No matches found.</Text>
          }
          renderItem={({ item }) => (
            <Card style={styles.card} mode="elevated">
              <Card.Content>
                <Text selectable variant="titleMedium" style={styles.questionText}>Q: {item.question}</Text>
                {revealedIds.has(item.id) ? (
                  <Text selectable variant="bodyMedium" style={styles.answerText}>A: {item.answer}</Text>
                ) : (
                  <View style={styles.hiddenAnswerContainer}>
                    <Text variant="bodySmall" style={styles.hiddenLabel}>Answer hidden (tap Show to reveal)</Text>
                  </View>
                )}
                <Text variant="labelSmall" style={styles.dateText}>
                  Added: {new Date(item.createdAt || Date.now()).toLocaleDateString()}
                </Text>
              </Card.Content>
              <Card.Actions style={styles.cardActions}>
                <Button compact mode="text" onPress={() => toggleReveal(item.id)}>
                  {revealedIds.has(item.id) ? 'Hide' : 'Show'}
                </Button>
                <IconButton icon="pencil" size={20} onPress={() => startEditing(item)} />
                <IconButton icon="trash-can" size={20} iconColor="#b91c1c" onPress={() => setItemPendingDelete(item)} />
              </Card.Actions>
            </Card>
          )}
        />

        <Portal>
          <Dialog visible={itemPendingDelete !== null} onDismiss={() => setItemPendingDelete(null)}>
            <Dialog.Title>Delete Entry</Dialog.Title>
            <Dialog.Content><Text>Are you sure?</Text></Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setItemPendingDelete(null)}>Cancel</Button>
              <Button onPress={() => itemPendingDelete && deleteQA(itemPendingDelete.id)}>Delete</Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f0f4f8', paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0 },
  keyboardWrapper: { flex: 1 },
  header: { padding: 20 },
  headerTitle: { fontWeight: '800', color: '#1e293b' },
  headerSubtitle: { color: '#64748b' },
  composer: { margin: 20, padding: 16, borderRadius: 16, backgroundColor: '#fff' },
  input: { backgroundColor: '#fff' },
  searchBar: { marginHorizontal: 20, marginBottom: 16, borderRadius: 12, backgroundColor: '#fff' },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  primaryButton: { borderRadius: 8 },
  listContent: { paddingHorizontal: 20, paddingBottom: 20 },
  card: { marginBottom: 12, backgroundColor: '#fff' },
  questionText: { fontWeight: '700', color: '#0f172a' },
  answerText: { marginTop: 4, color: '#475569' },
  hiddenAnswerContainer: { marginTop: 8, padding: 12, backgroundColor: '#f8fafc', borderRadius: 8, borderStyle: 'dashed', borderWidth: 1, borderColor: '#e2e8f0' },
  hiddenLabel: { color: '#94a3b8', textAlign: 'center', fontStyle: 'italic' },
  dateText: { marginTop: 8, color: '#94a3b8' },
  cardActions: { justifyContent: 'flex-end' },
  emptyText: { textAlign: 'center', marginTop: 20, color: '#64748b' },
});