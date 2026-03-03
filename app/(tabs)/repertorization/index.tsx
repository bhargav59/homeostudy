import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  FlatList,
  Alert,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';
import {
  useRepertorizationSessions,
  type SessionWithCount,
} from '@/src/hooks/useRepertorizationSessions';
import { createSession } from '@/src/db/user/repertorization';
import { useUserDB } from '@/src/db/providers';

const METHOD_LABELS: Record<string, string> = {
  sum_of_degrees: 'Sum of Degrees',
  sum_of_symptoms: 'Sum of Symptoms',
  eliminatory: 'Eliminatory',
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return d.toLocaleDateString();
}

const SessionRow = React.memo(function SessionRow({
  session,
  onPress,
  onDelete,
}: {
  session: SessionWithCount;
  onPress: (s: SessionWithCount) => void;
  onDelete: (s: SessionWithCount) => void;
}) {
  return (
    <Pressable
      style={styles.row}
      onPress={() => onPress(session)}
      android_ripple={{ color: colors.primary[50] }}
    >
      <View style={styles.rowMain}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {session.title ?? 'Untitled Session'}
        </Text>
        <View style={styles.rowMeta}>
          <View style={styles.methodBadge}>
            <Text style={styles.methodBadgeText}>
              {METHOD_LABELS[session.method] ?? session.method}
            </Text>
          </View>
          <Text style={styles.rowCount}>
            {session.rubric_count} rubric{session.rubric_count !== 1 ? 's' : ''}
          </Text>
          <Text style={styles.rowDate}>{formatDate(session.updated_at)}</Text>
        </View>
      </View>
      <Pressable
        style={styles.deleteButton}
        onPress={() => onDelete(session)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="trash-outline" size={18} color={colors.gray[400]} />
      </Pressable>
    </Pressable>
  );
});

export default function RepertorizationScreen() {
  const router = useRouter();
  const userDb = useUserDB();
  const { sessions, loading, refresh, removeSession } =
    useRepertorizationSessions();
  const [creating, setCreating] = useState(false);

  const handleCreate = useCallback(async () => {
    if (creating) return;
    setCreating(true);
    try {
      const count = sessions.length + 1;
      const id = await createSession(
        userDb,
        `Session ${count}`,
        'sum_of_degrees'
      );
      await refresh();
      router.push({
        pathname: '/(tabs)/repertorization/session/[sessionId]' as any,
        params: { sessionId: id.toString() },
      });
    } finally {
      setCreating(false);
    }
  }, [userDb, sessions.length, creating, refresh, router]);

  const handlePress = useCallback(
    (session: SessionWithCount) => {
      router.push({
        pathname: '/(tabs)/repertorization/session/[sessionId]' as any,
        params: { sessionId: session.id.toString() },
      });
    },
    [router]
  );

  const handleDelete = useCallback(
    (session: SessionWithCount) => {
      Alert.alert(
        'Delete Session',
        `Delete "${session.title ?? 'Untitled Session'}"?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => removeSession(session.id),
          },
        ]
      );
    },
    [removeSession]
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Repertorization',
          headerRight: () => (
            <Pressable
              onPress={handleCreate}
              disabled={creating}
              style={styles.addButton}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              {creating ? (
                <ActivityIndicator size="small" color={colors.primary[500]} />
              ) : (
                <Ionicons name="add" size={26} color={colors.primary[500]} />
              )}
            </Pressable>
          ),
        }}
      />
      <View style={styles.container}>
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary[500]} />
            <Text style={styles.loadingText}>Loading sessions...</Text>
          </View>
        ) : sessions.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons
              name="analytics-outline"
              size={56}
              color={colors.gray[300]}
            />
            <Text style={styles.emptyTitle}>No sessions yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap the + button to start a new repertorization session.
            </Text>
            <Pressable style={styles.createButton} onPress={handleCreate}>
              <Ionicons name="add-circle-outline" size={18} color="#fff" />
              <Text style={styles.createButtonText}>New Session</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={sessions}
            renderItem={({ item }) => (
              <SessionRow
                session={item}
                onPress={handlePress}
                onDelete={handleDelete}
              />
            )}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.light,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: colors.gray[500],
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.gray[700],
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.gray[500],
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: colors.primary[500],
    borderRadius: 20,
  },
  createButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  addButton: {
    paddingRight: 4,
  },
  listContent: {
    paddingTop: 8,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.gray[200],
    marginLeft: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#fff',
  },
  rowMain: {
    flex: 1,
    marginRight: 8,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.gray[900],
    marginBottom: 6,
  },
  rowMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  methodBadge: {
    backgroundColor: colors.primary[100],
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  methodBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary[700],
  },
  rowCount: {
    fontSize: 12,
    color: colors.gray[500],
  },
  rowDate: {
    fontSize: 12,
    color: colors.gray[400],
    marginLeft: 'auto',
  },
  deleteButton: {
    padding: 4,
  },
});
