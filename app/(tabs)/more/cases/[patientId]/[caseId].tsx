import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';
import { useUserDB } from '@/src/db/providers';
import type { Case, Prescription, FollowUp } from '@/src/db/types';

// ─── Status ──────────────────────────────────────────────────────────────────
const STATUSES: { value: string; label: string; color: string }[] = [
  { value: 'active', label: 'Active', color: colors.success },
  { value: 'follow_up', label: 'Follow-up', color: colors.warning },
  { value: 'closed', label: 'Closed', color: colors.gray[400] },
];

// ─── Editable field ───────────────────────────────────────────────────────────
function EditableField({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
}) {
  return (
    <View style={styles.fieldBlock}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.fieldInput, multiline && styles.fieldInputMulti]}
        value={value}
        onChangeText={onChange}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
        textAlignVertical={multiline ? 'top' : 'center'}
        placeholderTextColor={colors.gray[400]}
        placeholder={multiline ? 'Enter details…' : ''}
      />
    </View>
  );
}

export default function CaseDetailScreen() {
  const { patientId, caseId } = useLocalSearchParams<{
    patientId: string;
    caseId: string;
  }>();
  const db = useUserDB();
  const router = useRouter();

  const [cas, setCas] = useState<Case | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Editable fields
  const [title, setTitle] = useState('');
  const [complaint, setComplaint] = useState('');
  const [history, setHistory] = useState('');
  const [observations, setObservations] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [status, setStatus] = useState('active');

  // Related data
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);

  // Add prescription modal
  const [showRxModal, setShowRxModal] = useState(false);
  const [rxAbbr, setRxAbbr] = useState('');
  const [rxPotency, setRxPotency] = useState('');
  const [rxDosage, setRxDosage] = useState('');

  // Add follow-up modal
  const [showFuModal, setShowFuModal] = useState(false);
  const [fuResponse, setFuResponse] = useState('');
  const [fuNotes, setFuNotes] = useState('');
  const [fuNextAction, setFuNextAction] = useState('');

  const id = parseInt(caseId ?? '0', 10);

  const load = useCallback(async () => {
    const [c, rxs, fus] = await Promise.all([
      db.getFirstAsync<Case>('SELECT * FROM cases WHERE id = ?', [id]),
      db.getAllAsync<Prescription>(
        'SELECT * FROM prescriptions WHERE case_id = ? ORDER BY prescribed_at DESC',
        [id]
      ),
      db.getAllAsync<FollowUp>(
        'SELECT * FROM follow_ups WHERE case_id = ? ORDER BY date DESC',
        [id]
      ),
    ]);
    if (c) {
      setCas(c);
      setTitle(c.title ?? '');
      setComplaint(c.chief_complaint);
      setHistory(c.history ?? '');
      setObservations(c.observations ?? '');
      setAnalysis(c.analysis ?? '');
      setStatus(c.status);
    }
    setPrescriptions(rxs);
    setFollowUps(fus);
  }, [db, id]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  const handleSave = async () => {
    if (!complaint.trim()) {
      Alert.alert('Required', 'Chief complaint cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      await db.runAsync(
        `UPDATE cases SET title=?, chief_complaint=?, history=?, observations=?, analysis=?, status=?,
         updated_at=datetime('now') WHERE id=?`,
        [
          title.trim() || null,
          complaint.trim(),
          history.trim() || null,
          observations.trim() || null,
          analysis.trim() || null,
          status,
          id,
        ]
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCase = () => {
    Alert.alert('Delete Case', 'This will permanently delete the case.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await db.runAsync('DELETE FROM cases WHERE id = ?', [id]);
          router.back();
        },
      },
    ]);
  };

  const handleAddPrescription = async () => {
    if (!rxAbbr.trim()) {
      Alert.alert('Required', 'Remedy abbreviation is required.');
      return;
    }
    await db.runAsync(
      `INSERT INTO prescriptions (case_id, remedy_abbr, potency, dosage) VALUES (?, ?, ?, ?)`,
      [id, rxAbbr.trim().toUpperCase(), rxPotency.trim() || null, rxDosage.trim() || null]
    );
    setRxAbbr('');
    setRxPotency('');
    setRxDosage('');
    setShowRxModal(false);
    await load();
  };

  const handleAddFollowUp = async () => {
    await db.runAsync(
      `INSERT INTO follow_ups (case_id, response, notes, next_action) VALUES (?, ?, ?, ?)`,
      [id, fuResponse.trim() || null, fuNotes.trim() || null, fuNextAction.trim() || null]
    );
    setFuResponse('');
    setFuNotes('');
    setFuNextAction('');
    setShowFuModal(false);
    await load();
  };

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ title: 'Case' }} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary[500]} />
        </View>
      </>
    );
  }

  if (!cas) {
    return (
      <>
        <Stack.Screen options={{ title: 'Case' }} />
        <View style={styles.centered}>
          <Text style={styles.errorText}>Case not found.</Text>
        </View>
      </>
    );
  }

  const screenTitle = cas.title ?? cas.chief_complaint.slice(0, 30);

  return (
    <>
      <Stack.Screen
        options={{
          title: screenTitle,
          headerRight: () => (
            <Pressable onPress={handleDeleteCase} style={styles.headerBtn}>
              <Ionicons name="trash-outline" size={20} color={colors.error} />
            </Pressable>
          ),
        }}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {/* Status selector */}
          <View style={styles.card}>
            <Text style={styles.sectionHeader}>STATUS</Text>
            <View style={styles.statusRow}>
              {STATUSES.map((s) => (
                <Pressable
                  key={s.value}
                  style={[
                    styles.statusPill,
                    status === s.value && { backgroundColor: s.color + '20', borderColor: s.color },
                  ]}
                  onPress={() => setStatus(s.value)}
                >
                  <View style={[styles.statusDot, { backgroundColor: s.color }]} />
                  <Text
                    style={[
                      styles.statusPillText,
                      status === s.value && { color: s.color, fontWeight: '700' },
                    ]}
                  >
                    {s.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Case fields */}
          <View style={styles.card}>
            <Text style={styles.sectionHeader}>CASE DETAILS</Text>
            <EditableField label="Title" value={title} onChange={setTitle} />
            <EditableField
              label="Chief Complaint *"
              value={complaint}
              onChange={setComplaint}
              multiline
            />
            <EditableField
              label="History"
              value={history}
              onChange={setHistory}
              multiline
            />
            <EditableField
              label="Observations"
              value={observations}
              onChange={setObservations}
              multiline
            />
            <EditableField
              label="Analysis"
              value={analysis}
              onChange={setAnalysis}
              multiline
            />
            <Pressable
              style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.saveBtnText}>Save Changes</Text>
              )}
            </Pressable>
          </View>

          {/* Prescriptions */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.sectionHeader}>
                PRESCRIPTIONS ({prescriptions.length})
              </Text>
              <Pressable
                onPress={() => setShowRxModal(true)}
                style={styles.addBtn}
              >
                <Ionicons name="add" size={18} color={colors.primary[600]} />
                <Text style={styles.addBtnText}>Add</Text>
              </Pressable>
            </View>
            {prescriptions.length === 0 ? (
              <Text style={styles.emptyNote}>No prescriptions recorded.</Text>
            ) : (
              prescriptions.map((rx) => (
                <View key={rx.id} style={styles.rxRow}>
                  <View style={styles.rxAbbrBadge}>
                    <Text style={styles.rxAbbrText}>{rx.remedy_abbr}</Text>
                  </View>
                  <View style={styles.rxBody}>
                    <Text style={styles.rxAbbrFull}>{rx.remedy_abbr}</Text>
                    <Text style={styles.rxMeta}>
                      {[rx.potency, rx.dosage].filter(Boolean).join(' · ') ||
                        'No details'}
                    </Text>
                    <Text style={styles.rxDate}>
                      {new Date(rx.prescribed_at).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* Follow-ups */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.sectionHeader}>
                FOLLOW-UPS ({followUps.length})
              </Text>
              <Pressable
                onPress={() => setShowFuModal(true)}
                style={styles.addBtn}
              >
                <Ionicons name="add" size={18} color={colors.primary[600]} />
                <Text style={styles.addBtnText}>Add</Text>
              </Pressable>
            </View>
            {followUps.length === 0 ? (
              <Text style={styles.emptyNote}>No follow-ups recorded.</Text>
            ) : (
              followUps.map((fu) => (
                <View key={fu.id} style={styles.fuRow}>
                  <Text style={styles.fuDate}>
                    {new Date(fu.date).toLocaleDateString()}
                  </Text>
                  {fu.response ? (
                    <Text style={styles.fuField}>
                      <Text style={styles.fuFieldLabel}>Response: </Text>
                      {fu.response}
                    </Text>
                  ) : null}
                  {fu.notes ? (
                    <Text style={styles.fuField}>
                      <Text style={styles.fuFieldLabel}>Notes: </Text>
                      {fu.notes}
                    </Text>
                  ) : null}
                  {fu.next_action ? (
                    <Text style={styles.fuField}>
                      <Text style={styles.fuFieldLabel}>Next action: </Text>
                      {fu.next_action}
                    </Text>
                  ) : null}
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Add Prescription Modal */}
      <Modal
        visible={showRxModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRxModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setShowRxModal(false)}
          />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Prescription</Text>
            <TextInput
              style={styles.input}
              placeholder="Remedy abbreviation *  (e.g. Ars, Bell)"
              placeholderTextColor={colors.gray[400]}
              value={rxAbbr}
              onChangeText={setRxAbbr}
              autoCapitalize="words"
              autoFocus
            />
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.input, styles.inputHalf]}
                placeholder="Potency (e.g. 30C)"
                placeholderTextColor={colors.gray[400]}
                value={rxPotency}
                onChangeText={setRxPotency}
              />
              <TextInput
                style={[styles.input, styles.inputHalf]}
                placeholder="Dosage"
                placeholderTextColor={colors.gray[400]}
                value={rxDosage}
                onChangeText={setRxDosage}
              />
            </View>
            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setShowRxModal(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveBtn} onPress={handleAddPrescription}>
                <Text style={styles.saveBtnText}>Add</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add Follow-up Modal */}
      <Modal
        visible={showFuModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFuModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setShowFuModal(false)}
          />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Follow-up</Text>
            <TextInput
              style={[styles.input, styles.inputMulti]}
              placeholder="Patient response"
              placeholderTextColor={colors.gray[400]}
              value={fuResponse}
              onChangeText={setFuResponse}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              autoFocus
            />
            <TextInput
              style={[styles.input, styles.inputMulti]}
              placeholder="Notes"
              placeholderTextColor={colors.gray[400]}
              value={fuNotes}
              onChangeText={setFuNotes}
              multiline
              numberOfLines={2}
              textAlignVertical="top"
            />
            <TextInput
              style={styles.input}
              placeholder="Next action"
              placeholderTextColor={colors.gray[400]}
              value={fuNextAction}
              onChangeText={setFuNextAction}
            />
            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setShowFuModal(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveBtn} onPress={handleAddFollowUp}>
                <Text style={styles.saveBtnText}>Add</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: colors.surface.light },
  content: { padding: 12, gap: 12, paddingBottom: 40 },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorText: { fontSize: 16, color: colors.gray[500] },
  headerBtn: { padding: 4, marginRight: 4 },
  card: {
    backgroundColor: colors.background.light,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray[200],
    padding: 14,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.gray[500],
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  statusRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.gray[200],
    backgroundColor: colors.surface.light,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusPillText: { fontSize: 13, color: colors.gray[600] },
  fieldBlock: { marginBottom: 10 },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.gray[500],
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fieldInput: {
    borderWidth: 1,
    borderColor: colors.gray[300],
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: colors.gray[900],
    backgroundColor: colors.surface.light,
  },
  fieldInputMulti: { minHeight: 80, textAlignVertical: 'top' },
  saveBtn: {
    backgroundColor: colors.primary[600],
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: colors.primary[50],
    borderWidth: 1,
    borderColor: colors.primary[200],
  },
  addBtnText: { fontSize: 13, fontWeight: '600', color: colors.primary[600] },
  emptyNote: {
    fontSize: 13,
    color: colors.gray[400],
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 8,
  },
  rxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gray[200],
  },
  rxAbbrBadge: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  rxAbbrText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  rxBody: { flex: 1 },
  rxAbbrFull: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary[700],
  },
  rxMeta: { fontSize: 12, color: colors.gray[600], marginTop: 1 },
  rxDate: { fontSize: 11, color: colors.gray[400], marginTop: 1 },
  fuRow: {
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gray[200],
  },
  fuDate: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary[600],
    marginBottom: 3,
  },
  fuField: { fontSize: 13, color: colors.gray[700], lineHeight: 19, marginTop: 2 },
  fuFieldLabel: { fontWeight: '700', color: colors.gray[600] },
  // Modal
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
    marginBottom: 16,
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
  inputMulti: { minHeight: 72, textAlignVertical: 'top' },
  inputRow: { flexDirection: 'row', gap: 10 },
  inputHalf: { flex: 1, marginBottom: 10 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 4 },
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
});
