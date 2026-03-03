import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Pressable,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';
import { useUserDB } from '@/src/db/providers';
import type { Patient, Case } from '@/src/db/types';

const STATUS_COLORS: Record<string, string> = {
  active: colors.success,
  follow_up: colors.warning,
  closed: colors.gray[400],
};

const STATUS_LABELS: Record<string, string> = {
  active: 'Active',
  follow_up: 'Follow-up',
  closed: 'Closed',
};

function CaseRow({ cas, onPress }: { cas: Case; onPress: () => void }) {
  const color = STATUS_COLORS[cas.status] ?? colors.gray[400];
  return (
    <Pressable
      style={styles.caseRow}
      onPress={onPress}
      android_ripple={{ color: colors.primary[50] }}
    >
      <View style={[styles.statusDot, { backgroundColor: color }]} />
      <View style={styles.caseText}>
        <Text style={styles.caseTitle} numberOfLines={1}>
          {cas.title ?? cas.chief_complaint}
        </Text>
        <Text style={styles.caseMeta}>
          {STATUS_LABELS[cas.status] ?? cas.status} ·{' '}
          {new Date(cas.created_at).toLocaleDateString()}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.gray[400]} />
    </Pressable>
  );
}

export default function PatientDetailScreen() {
  const { patientId } = useLocalSearchParams<{ patientId: string }>();
  const db = useUserDB();
  const router = useRouter();

  const [patient, setPatient] = useState<Patient | null>(null);
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [complaint, setComplaint] = useState('');
  const [caseTitle, setCaseTitle] = useState('');
  const [creating, setCreating] = useState(false);

  const id = parseInt(patientId ?? '0', 10);

  const load = useCallback(async () => {
    const [p, c] = await Promise.all([
      db.getFirstAsync<Patient>('SELECT * FROM patients WHERE id = ?', [id]),
      db.getAllAsync<Case>(
        'SELECT * FROM cases WHERE patient_id = ? ORDER BY created_at DESC',
        [id]
      ),
    ]);
    setPatient(p);
    setCases(c);
  }, [db, id]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  const handleCreateCase = async () => {
    if (!complaint.trim()) {
      Alert.alert('Required', 'Chief complaint is required.');
      return;
    }
    setCreating(true);
    try {
      await db.runAsync(
        `INSERT INTO cases (patient_id, title, chief_complaint) VALUES (?, ?, ?)`,
        [id, caseTitle.trim() || null, complaint.trim()]
      );
      setComplaint('');
      setCaseTitle('');
      setShowModal(false);
      await load();
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ title: 'Patient' }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
        </View>
      </>
    );
  }

  if (!patient) {
    return (
      <>
        <Stack.Screen options={{ title: 'Patient' }} />
        <View style={styles.centered}>
          <Text style={styles.emptyTitle}>Patient not found</Text>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: patient.name,
          headerRight: () => (
            <Pressable style={styles.addBtn} onPress={() => setShowModal(true)}>
              <Ionicons name="add" size={26} color={colors.primary[600]} />
            </Pressable>
          ),
        }}
      />
      <View style={styles.container}>
        {/* Patient summary */}
        <View style={styles.patientCard}>
          <View style={styles.patientAvatar}>
            <Text style={styles.patientAvatarText}>
              {patient.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View>
            <Text style={styles.patientName}>{patient.name}</Text>
            <Text style={styles.patientMeta}>
              {[patient.age ? `${patient.age} yrs` : null, patient.gender]
                .filter(Boolean)
                .join(' · ') || 'No details'}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>CASES ({cases.length})</Text>

        {cases.length === 0 ? (
          <View style={styles.emptyCases}>
            <Text style={styles.emptySubtitle}>
              No cases recorded yet. Tap + to add a case.
            </Text>
          </View>
        ) : (
          <FlatList
            data={cases}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <CaseRow
                cas={item}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/more/cases/[patientId]/[caseId]' as any,
                    params: {
                      patientId: id.toString(),
                      caseId: item.id.toString(),
                    },
                  })
                }
              />
            )}
          />
        )}

        <Modal
          visible={showModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowModal(false)}
        >
          <KeyboardAvoidingView
            style={styles.modalOverlay}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <Pressable
              style={styles.modalBackdrop}
              onPress={() => setShowModal(false)}
            />
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>New Case</Text>
              <TextInput
                style={styles.input}
                placeholder="Case title (optional)"
                placeholderTextColor={colors.gray[400]}
                value={caseTitle}
                onChangeText={setCaseTitle}
              />
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Chief complaint *"
                placeholderTextColor={colors.gray[400]}
                value={complaint}
                onChangeText={setComplaint}
                multiline
                numberOfLines={3}
                autoFocus
              />
              <View style={styles.modalActions}>
                <Pressable
                  style={styles.cancelBtn}
                  onPress={() => setShowModal(false)}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.saveBtn,
                    creating && styles.saveBtnDisabled,
                  ]}
                  onPress={handleCreateCase}
                  disabled={creating}
                >
                  {creating ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.saveBtnText}>Create</Text>
                  )}
                </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.light },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.gray[700],
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.gray[500],
    textAlign: 'center',
  },
  patientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    backgroundColor: colors.primary[50],
    borderBottomWidth: 1,
    borderBottomColor: colors.primary[100],
  },
  patientAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary[200],
    alignItems: 'center',
    justifyContent: 'center',
  },
  patientAvatarText: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary[800],
  },
  patientName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.gray[900],
  },
  patientMeta: { fontSize: 13, color: colors.gray[600] },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.gray[500],
    letterSpacing: 0.8,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  emptyCases: {
    padding: 24,
    alignItems: 'center',
  },
  caseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gray[200],
    gap: 12,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  caseText: { flex: 1 },
  caseTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.gray[900],
  },
  caseMeta: { fontSize: 12, color: colors.gray[500], marginTop: 2 },
  addBtn: { marginRight: 4, padding: 4 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalCard: {
    backgroundColor: colors.background.light,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.gray[900],
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.gray[300],
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: colors.gray[900],
    marginBottom: 10,
    backgroundColor: colors.surface.light,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gray[300],
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.gray[700],
  },
  saveBtn: {
    flex: 2,
    paddingVertical: 13,
    borderRadius: 10,
    backgroundColor: colors.primary[500],
    alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
});
