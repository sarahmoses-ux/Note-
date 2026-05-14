import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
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
  FAB,
  IconButton,
  Modal,
  Portal,
  Surface,
  Text,
  TextInput,
} from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import SignatureScreen from 'react-native-signature-canvas';

type Note = {
  id: string;
  text: string;
  image?: string;
  signature?: string;
};

const STORAGE_KEY = '@sarah_workspace_notes';

export default function HomeScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteText, setNoteText] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [notePendingDelete, setNotePendingDelete] = useState<Note | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [signature, setSignature] = useState<string | null>(null);
  const [showSig, setShowSig] = useState(false);

  useEffect(() => {
    const loadNotes = async () => {
      try {
        const savedNotes = await AsyncStorage.getItem(STORAGE_KEY);

        if (savedNotes) {
          setNotes(JSON.parse(savedNotes) as Note[]);
        }
      } catch (error) {
        console.error('Failed to load notes.', error);
      } finally {
        setIsLoaded(true);
      }
    };

    loadNotes();
  }, []);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes)).catch((error) =>
      console.error('Failed to save notes.', error)
    );
  }, [isLoaded, notes]);

  const resetComposer = () => {
    setEditingNoteId(null);
    setNoteText('');
    setImage(null);
    setSignature(null);
  };

  const saveNote = () => {
    const trimmedText = noteText.trim();

    if (!trimmedText && !image && !signature) {
      return;
    }

    if (editingNoteId) {
      setNotes((currentNotes) =>
        currentNotes.map((note) =>
          note.id === editingNoteId
            ? {
                ...note,
                text: trimmedText,
                image: image ?? undefined,
                signature: signature ?? undefined,
              }
            : note
        )
      );
    } else {
      setNotes((currentNotes) => [
        {
          id: Date.now().toString(),
          text: trimmedText,
          image: image ?? undefined,
          signature: signature ?? undefined,
        },
        ...currentNotes,
      ]);
    }

    resetComposer();
  };

  const deleteNote = (id: string) => {
    setNotes((currentNotes) => currentNotes.filter((note) => note.id !== id));

    if (editingNoteId === id) {
      resetComposer();
    }

    setNotePendingDelete(null);
  };

  const startEditingNote = (note: Note) => {
    setEditingNoteId(note.id);
    setNoteText(note.text);
    setImage(note.image ?? null);
    setSignature(note.signature ?? null);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView
        style={styles.keyboardWrapper}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 16 : 0}>
        <FlatList
          style={styles.list}
          contentContainerStyle={[
            styles.listContent,
            notes.length === 0 ? styles.emptyListContent : null,
          ]}
          data={notes}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <>
              <View style={styles.header}>
                <View style={styles.headerBadge}>
                  <Text variant="labelLarge" style={styles.headerBadgeText}>
                    {notes.length} {notes.length === 1 ? 'note' : 'notes'}
                  </Text>
                </View>
                <Text variant="headlineMedium" style={styles.headerTitle}>
                  Sarah&apos;s Workspace
                </Text>
                <Text variant="bodyMedium" style={styles.headerSubtitle}>
                  Capture quick thoughts, attach visuals, and keep every note neatly organized.
                </Text>
              </View>

              <Surface style={styles.composer} elevation={2}>
                <View style={styles.composerHeader}>
                  <Text variant="titleMedium" style={styles.composerTitle}>
                    {editingNoteId ? 'Edit note' : 'Create a note'}
                  </Text>
                  <Text variant="bodySmall" style={styles.composerCaption}>
                    Add text, an image, or a signature from one clean workspace.
                  </Text>
                </View>

                <TextInput
                  mode="outlined"
                  value={noteText}
                  onChangeText={setNoteText}
                  label={editingNoteId ? 'Update note' : 'New note'}
                  placeholder={editingNoteId ? 'Update your note...' : 'Write a note...'}
                  multiline
                  style={styles.input}
                  contentStyle={styles.inputContent}
                  outlineStyle={styles.inputOutline}
                />

                <View style={styles.toolRow}>
                  <Button
                    onPress={pickImage}
                    mode="outlined"
                    icon="image-outline"
                    style={styles.toolButton}>
                    {image ? 'Change Image' : 'Add Image'}
                  </Button>
                  <Button
                    mode="outlined"
                    icon="draw"
                    style={styles.toolButton}
                    onPress={() => setShowSig(true)}>
                    Sign
                  </Button>
                </View>

                {image || signature ? (
                  <View style={styles.previewPanel}>
                    <Text variant="labelMedium" style={styles.previewLabel}>
                      Attachments preview
                    </Text>
                    {image ? <Image source={{ uri: image }} style={styles.preview} /> : null}
                    {signature ? <Image source={{ uri: signature }} style={styles.previewSig} /> : null}
                  </View>
                ) : null}

                <View style={styles.actionRow}>
                  <Button
                    mode="contained"
                    onPress={saveNote}
                    style={styles.primaryButton}
                    contentStyle={styles.primaryButtonContent}>
                    {editingNoteId ? 'Update Note' : 'Add Note'}
                  </Button>
                  {editingNoteId ? (
                    <Button
                      mode="outlined"
                      onPress={resetComposer}
                      style={styles.secondaryButton}
                      contentStyle={styles.secondaryButtonContent}>
                      Cancel
                    </Button>
                  ) : null}
                </View>
              </Surface>

              <Modal
                visible={showSig}
                onDismiss={() => setShowSig(false)}
                contentContainerStyle={styles.sigModal}>
                <SignatureScreen
                  onOK={(sig) => {
                    setSignature(sig);
                    setShowSig(false);
                  }}
                  descriptionText="Sign above"
                  clearText="Clear"
                  confirmText="Save"
                  webStyle={`
                    .m-signature-pad {
                      box-shadow: none;
                      border: none;
                    }
                    .m-signature-pad--footer {
                      display: flex;
                      margin-bottom: 20px;
                    }
                  `}
                />
              </Modal>
            </>
          }
          ItemSeparatorComponent={() => <View style={styles.listSpacer} />}
          ListEmptyComponent={
            <Surface style={styles.emptyState} elevation={1}>
              <Text variant="titleMedium" style={styles.emptyTitle}>
                No notes yet
              </Text>
              <Text variant="bodyMedium" style={styles.emptyText}>
                Start with a quick note above and your workspace will fill up here.
              </Text>
            </Surface>
          }
          renderItem={({ item }) => (
            <Card style={styles.noteCard} mode="elevated">
              <Card.Content style={styles.noteContent}>
                <View style={styles.noteTopRow}>
                  <Text variant="labelMedium" style={styles.noteLabel}>
                    {item.text ? 'Saved note' : 'Attachment note'}
                  </Text>
                  <View style={styles.noteActionIcons}>
                    <IconButton
                      icon="pencil-outline"
                      mode="contained-tonal"
                      size={18}
                      iconColor="#0f766e"
                      containerColor="#ccfbf1"
                      onPress={() => startEditingNote(item)}
                    />
                    <IconButton
                      icon="trash-can-outline"
                      mode="contained-tonal"
                      size={18}
                      iconColor="#b91c1c"
                      containerColor="#fee2e2"
                      onPress={() => setNotePendingDelete(item)}
                    />
                  </View>
                </View>

                {item.text ? (
                  <Text selectable variant="bodyLarge" style={styles.noteText}>
                    {item.text}
                  </Text>
                ) : (
                  <Text variant="bodyMedium" style={styles.notePlaceholder}>
                    This note contains attachments only.
                  </Text>
                )}

                {item.image ? <Image source={{ uri: item.image }} style={styles.noteImage} /> : null}
                {item.signature ? <Image source={{ uri: item.signature }} style={styles.sigImage} /> : null}
              </Card.Content>

              <Card.Actions style={styles.noteActions}>
                <Text variant="bodySmall" style={styles.noteFooterText}>
                  Tap edit to revise this note.
                </Text>
              </Card.Actions>
            </Card>
          )}
        />

        <Portal>
          <Dialog visible={notePendingDelete !== null} onDismiss={() => setNotePendingDelete(null)}>
            <Dialog.Title>Delete Note</Dialog.Title>
            <Dialog.Content>
              <Text variant="bodyMedium">
                Are you sure you want to delete this note? This action cannot be undone.
              </Text>
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setNotePendingDelete(null)}>Cancel</Button>
              <Button onPress={() => notePendingDelete && deleteNote(notePendingDelete.id)}>
                Delete
              </Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </KeyboardAvoidingView>

      <FAB
        icon={editingNoteId ? 'close' : 'plus'}
        style={styles.fab}
        onPress={resetComposer}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f4f7f5',
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight ?? 0 : 0,
  },
  keyboardWrapper: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 96,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    marginBottom: 12,
    borderRadius: 28,
    backgroundColor: '#dff6ef',
    borderWidth: 1,
    borderColor: '#c3eadf',
  },
  headerBadge: {
    alignSelf: 'flex-start',
    marginBottom: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#0f766e',
  },
  headerBadgeText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  headerTitle: {
    color: '#12372f',
    fontWeight: '800',
  },
  headerSubtitle: {
    marginTop: 6,
    color: '#406459',
  },
  composer: {
    marginBottom: 8,
    padding: 16,
    borderRadius: 24,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e3ece8',
  },
  composerHeader: {
    marginBottom: 14,
  },
  composerTitle: {
    color: '#173c34',
    fontWeight: '700',
  },
  composerCaption: {
    marginTop: 4,
    color: '#5d746d',
  },
  input: {
    backgroundColor: 'transparent',
  },
  inputContent: {
    minHeight: 90,
  },
  inputOutline: {
    borderRadius: 18,
    borderColor: '#cfded8',
  },
  toolRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  toolButton: {
    flex: 1,
    borderRadius: 16,
  },
  previewPanel: {
    marginTop: 16,
    padding: 12,
    borderRadius: 18,
    backgroundColor: '#f6faf8',
    borderWidth: 1,
    borderColor: '#dbe8e2',
  },
  previewLabel: {
    marginBottom: 10,
    color: '#527067',
    textTransform: 'uppercase',
  },
  preview: {
    width: '100%',
    height: 140,
    marginBottom: 10,
    borderRadius: 16,
    resizeMode: 'cover',
    backgroundColor: '#e9efec',
  },
  previewSig: {
    width: '100%',
    height: 90,
    borderRadius: 16,
    resizeMode: 'contain',
    backgroundColor: '#e9efec',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  primaryButton: {
    borderRadius: 999,
    backgroundColor: '#0f766e',
  },
  primaryButtonContent: {
    paddingHorizontal: 6,
  },
  secondaryButton: {
    borderRadius: 999,
  },
  secondaryButtonContent: {
    paddingHorizontal: 4,
  },
  sigModal: {
    backgroundColor: '#ffffff',
    margin: 20,
    height: 400,
    borderRadius: 24,
    overflow: 'hidden',
  },
  listSpacer: {
    height: 12,
  },
  emptyState: {
    marginTop: 12,
    alignItems: 'center',
    padding: 28,
    borderRadius: 24,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2ebe7',
  },
  emptyTitle: {
    color: '#173c34',
    fontWeight: '700',
  },
  emptyText: {
    marginTop: 8,
    color: '#6b7f8c',
    textAlign: 'center',
  },
  noteCard: {
    borderRadius: 24,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e3ece8',
  },
  noteContent: {
    paddingTop: 16,
  },
  noteTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  noteLabel: {
    color: '#5d746d',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  noteActionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: -8,
  },
  noteText: {
    color: '#1f2937',
    lineHeight: 24,
  },
  notePlaceholder: {
    color: '#6b7280',
    fontStyle: 'italic',
  },
  noteImage: {
    width: '100%',
    height: 220,
    marginTop: 14,
    borderRadius: 18,
  },
  sigImage: {
    width: '100%',
    height: 70,
    marginTop: 12,
    borderRadius: 14,
    resizeMode: 'contain',
    backgroundColor: '#f7faf8',
  },
  noteActions: {
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 0,
    paddingBottom: 14,
  },
  noteFooterText: {
    color: '#6b7f8c',
  },
  fab: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    margin: 16,
    backgroundColor: '#0f766e',
  },
});
