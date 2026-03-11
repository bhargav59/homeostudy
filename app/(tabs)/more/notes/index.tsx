import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Alert,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Modal,
  ScrollView,
} from 'react-native';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';
import { useUserDB } from '@/src/db/providers';
import type { Note } from '@/src/db/types';

const CATEGORIES = ['All', 'study', 'clinical', 'comparison', 'other'] as const;

// ============================================================
// Note Item Component
// ============================================================

const NoteItem = React.memo(function NoteItem({
  item,
  onPress,
  onDelete,
  onTogglePin,
}: {
  item: Note;
  onPress: (note: Note) => void;
  onDelete: (id: number) => void;
  onTogglePin: (id: number, pinned: number) => void;
}) {
  return (
    <Pressable style={styles.noteCard} onPress={() => onPress(item)}>
      <View style={styles.noteHeader}>
        <Pressable
          style={styles.pinBtn}
          onPress={() => onTogglePin(item.id, item.pinned)}
          hitSlop={8}
        >
          <Ionicons
            name={item.pinned ? 'pin' : 'pin-outline'}
            size={16}
            color={item.pinned ? colors.primary[600] : colors.gray[400]}
          />
        </Pressable>
        <Text style={styles.noteTitle} numberOfLines={1}>
          {item.title || 'Untitled Note'}
        </Text>
        {item.category ? (
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
        ) : null}
        <Pressable
          style={styles.deleteBtn}
          onPress={() => onDelete(item.id)}
          hitSlop={8}
        >
          <Ionicons name="trash-outline" size={16} color={colors.gray[400]} />
        </Pressable>
      </View>
      <Text style={styles.notePreview} numberOfLines={3}>
        {item.note_text}
      </Text>
      <View style={styles.noteMeta}>
        {item.target_type !== 'general' ? (
          <Text style={styles.metaText}>
            {item.target_type} #{item.target_id}
          </Text>
        ) : null}
        <Text style={styles.metaDate}>
          {new Date(item.updated_at).toLocaleDateString()}
        </Text>
      </View>
    </Pressable>
  );
});

// ============================================================
// Note Editor Modal
// ============================================================

function NoteEditorModal({
  visible,
  note,
  onSave,
  onClose,
}: {
  visible: boolean;
  note: Note | null;
  onSave: (data: {
    id?: number;
    title: string;
    note_text: string;
    category: string;
  }) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('study');

  useEffect(() => {
    if (note) {
      setTitle(note.title || '');
      setContent(note.note_text);
      setCategory(note.category || 'study');
    } else {
      setTitle('');
      setContent('');
      setCategory('study');
    }
  }, [note, visible]);

  const handleSave = () => {
    if (!content.trim()) {
      Alert.alert('Error', 'Note content cannot be empty');
      return;
    }
    onSave({
      id: note?.id,
      title: title.trim(),
      note_text: content.trim(),
      category,
    });
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <KeyboardAvoidingView
        style={styles.modalContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.modalHeader}>
          <Pressable onPress={onClose}>
            <Text style={styles.modalCancel}>Cancel</Text>
          </Pressable>
          <Text style={styles.modalTitle}>
            {note ? 'Edit Note' : 'New Note'}
          </Text>
          <Pressable onPress={handleSave}>
            <Text style={styles.modalSave}>Save</Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.modalBody}
          keyboardShouldPersistTaps="handled"
        >
          <TextInput
            style={styles.titleInput}
            placeholder="Note title..."
            value={title}
            onChangeText={setTitle}
            placeholderTextColor={colors.gray[400]}
          />

          {/* Category picker */}
          <View style={styles.categoryPicker}>
            {(['study', 'clinical', 'comparison', 'other'] as const).map(
              (cat) => (
                <Pressable
                  key={cat}
                  style={[
                    styles.categoryPill,
                    category === cat && styles.categoryPillActive,
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text
                    style={[
                      styles.categoryPillText,
                      category === cat && styles.categoryPillTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              ),
            )}
          </View>

          <TextInput
            style={styles.contentInput}
            placeholder="Write your note..."
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
            placeholderTextColor={colors.gray[400]}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ============================================================
// Main Screen
// ============================================================

export default function NotesScreen() {
  const db = useUserDB();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [editorVisible, setEditorVisible] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const cancelRef = useRef(false);

  const loadNotes = useCallback(async () => {
    cancelRef.current = false;
    setLoading(true);
    try {
      let query = 'SELECT * FROM notes ORDER BY pinned DESC, updated_at DESC';
      let params: any[] = [];
      if (filter !== 'All') {
        query =
          'SELECT * FROM notes WHERE category = ? ORDER BY pinned DESC, updated_at DESC';
        params = [filter];
      }
      const rows = await db.getAllAsync<Note>(query, params);
      if (!cancelRef.current) setNotes(rows);
    } finally {
      if (!cancelRef.current) setLoading(false);
    }
  }, [db, filter]);

  useEffect(() => {
    loadNotes();
    return () => {
      cancelRef.current = true;
    };
  }, [loadNotes]);

  const handleSave = useCallback(
    async (data: {
      id?: number;
      title: string;
      note_text: string;
      category: string;
    }) => {
      if (data.id) {
        await db.runAsync(
          `UPDATE notes SET title = ?, note_text = ?, category = ?, updated_at = datetime('now') WHERE id = ?`,
          [data.title, data.note_text, data.category, data.id],
        );
      } else {
        await db.runAsync(
          `INSERT INTO notes (target_type, target_id, title, note_text, category, pinned) VALUES (?, ?, ?, ?, ?, ?)`,
          ['general', 0, data.title, data.note_text, data.category, 0],
        );
      }
      setEditorVisible(false);
      setEditingNote(null);
      loadNotes();
    },
    [db, loadNotes],
  );

  const handleDelete = useCallback(
    (id: number) => {
      Alert.alert('Delete Note', 'Are you sure you want to delete this note?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await db.runAsync('DELETE FROM notes WHERE id = ?', [id]);
            loadNotes();
          },
        },
      ]);
    },
    [db, loadNotes],
  );

  const handleTogglePin = useCallback(
    async (id: number, currentPinned: number) => {
      await db.runAsync('UPDATE notes SET pinned = ? WHERE id = ?', [
        currentPinned ? 0 : 1,
        id,
      ]);
      loadNotes();
    },
    [db, loadNotes],
  );

  const handlePress = useCallback((note: Note) => {
    setEditingNote(note);
    setEditorVisible(true);
  }, []);

  const handleNew = useCallback(() => {
    setEditingNote(null);
    setEditorVisible(true);
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Note }) => (
      <NoteItem
        item={item}
        onPress={handlePress}
        onDelete={handleDelete}
        onTogglePin={handleTogglePin}
      />
    ),
    [handlePress, handleDelete, handleTogglePin],
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Notes',
          headerRight: () => (
            <Pressable onPress={handleNew} hitSlop={8}>
              <Ionicons
                name="add-circle-outline"
                size={26}
                color={colors.primary[600]}
              />
            </Pressable>
          ),
        }}
      />
      <View style={styles.container}>
        {/* Category Filter Pills */}
        <View style={styles.filterRow}>
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              style={[
                styles.filterPill,
                filter === cat && styles.filterPillActive,
              ]}
              onPress={() => setFilter(cat)}
            >
              <Text
                style={[
                  styles.filterPillText,
                  filter === cat && styles.filterPillTextActive,
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </View>

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary[500]} />
            <Text style={styles.loadingText}>Loading notes...</Text>
          </View>
        ) : notes.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons
              name="document-text-outline"
              size={48}
              color={colors.gray[300]}
            />
            <Text style={styles.emptyTitle}>No notes yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap + to create your first study note
            </Text>
          </View>
        ) : (
          <FlatList
            data={notes}
            renderItem={renderItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContent}
          />
        )}
      </View>

      <NoteEditorModal
        visible={editorVisible}
        note={editingNote}
        onSave={handleSave}
        onClose={() => {
          setEditorVisible(false);
          setEditingNote(null);
        }}
      />
    </>
  );
}

// ============================================================
// Styles
// ============================================================

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.light },
  listContent: { paddingBottom: 24 },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: { marginTop: 12, fontSize: 15, color: colors.gray[500] },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.gray[700],
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.gray[500],
    marginTop: 8,
    textAlign: 'center',
  },

  // Filter pills
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.gray[100],
  },
  filterPillActive: {
    backgroundColor: colors.primary[500],
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.gray[600],
  },
  filterPillTextActive: {
    color: '#fff',
  },

  // Note card
  noteCard: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  pinBtn: { padding: 2 },
  noteTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.gray[900],
  },
  categoryBadge: {
    backgroundColor: colors.primary[50],
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  categoryText: {
    fontSize: 11,
    color: colors.primary[600],
    fontWeight: '500',
  },
  deleteBtn: { padding: 2 },
  notePreview: {
    fontSize: 13,
    color: colors.gray[600],
    lineHeight: 19,
  },
  noteMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  metaText: { fontSize: 11, color: colors.gray[400] },
  metaDate: { fontSize: 11, color: colors.gray[400] },

  // Modal
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background.light,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
  },
  modalCancel: { fontSize: 16, color: colors.gray[500] },
  modalTitle: { fontSize: 17, fontWeight: '600', color: colors.gray[900] },
  modalSave: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary[600],
  },
  modalBody: { flex: 1, padding: 16 },
  titleInput: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.gray[900],
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[200],
    paddingBottom: 12,
    marginBottom: 12,
  },
  categoryPicker: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.gray[100],
  },
  categoryPillActive: {
    backgroundColor: colors.primary[500],
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.gray[600],
  },
  categoryPillTextActive: {
    color: '#fff',
  },
  contentInput: {
    flex: 1,
    fontSize: 15,
    color: colors.gray[800],
    lineHeight: 22,
    minHeight: 200,
  },
});
