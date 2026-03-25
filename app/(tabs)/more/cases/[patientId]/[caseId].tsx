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
import type { Case, CaseSymptom, Prescription, FollowUp, RepertorizationSession } from '@/src/db/types';

// ─── Constants ───────────────────────────────────────────────────────────────
const STATUSES = [
  { value: 'active', label: 'Active', color: colors.success },
  { value: 'follow_up', label: 'Follow-up', color: colors.warning },
  { value: 'closed', label: 'Closed', color: colors.gray[400] },
];

const THERMAL_OPTIONS = ['Hot', 'Chilly', 'Neutral', 'Variable'];
const THIRST_OPTIONS = ['Thirsty', 'Thirstless', 'Normal', 'Variable'];
const APPETITE_OPTIONS = ['Increased', 'Decreased', 'Normal', 'Variable'];
const SLEEP_OPTIONS = ['Good', 'Disturbed', 'Insomnia', 'Restless', 'Early waking'];
const PERSPIRATION_OPTIONS = ['Profuse', 'Scanty', 'Normal', 'Offensive', 'Cold sweat'];
const SYMPTOM_CATEGORIES = ['Mind', 'Head', 'Eyes', 'Ears', 'Nose', 'Face', 'Mouth', 'Throat', 'Stomach', 'Abdomen', 'Rectum', 'Urinary', 'Male', 'Female', 'Respiratory', 'Heart', 'Back', 'Extremities', 'Skin', 'Sleep', 'Fever', 'Generals'];

// ─── Pill Selector Component ─────────────────────────────────────────────────
function PillSelector({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  return (
    <View style={styles.pillBlock}>
      <Text style={styles.pillLabel}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillScroll}>
        <View style={styles.pillRow}>
          {options.map((opt) => (
            <Pressable
              key={opt}
              style={[styles.pill, value === opt && styles.pillActive]}
              onPress={() => onChange(value === opt ? null : opt)}
            >
              <Text style={[styles.pillText, value === opt && styles.pillTextActive]}>{opt}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Editable field ───────────────────────────────────────────────────────────
function EditableField({
  label,
  value,
  onChange,
  multiline = false,
  placeholder = '',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  placeholder?: string;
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
        placeholder={placeholder || (multiline ? 'Enter details...' : '')}
      />
    </View>
  );
}

export default function CaseDetailScreen() {
  const { patientId, caseId } = useLocalSearchParams<{ patientId: string; caseId: string }>();
  const db = useUserDB();
  const router = useRouter();

  const [cas, setCas] = useState<Case | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Case details
  const [title, setTitle] = useState('');
  const [complaint, setComplaint] = useState('');
  const [history, setHistory] = useState('');
  const [observations, setObservations] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [status, setStatus] = useState('active');

  // Physical Generals
  const [thermal, setThermal] = useState<string | null>(null);
  const [thirst, setThirst] = useState<string | null>(null);
  const [appetite, setAppetite] = useState<string | null>(null);
  const [sleepPattern, setSleepPattern] = useState<string | null>(null);
  const [perspiration, setPerspiration] = useState<string | null>(null);
  const [desires, setDesires] = useState('');
  const [aversions, setAversions] = useState('');

  // Mental/Emotional
  const [mentalState, setMentalState] = useState('');
  const [fears, setFears] = useState('');
  const [mood, setMood] = useState('');

  // Related data
  const [symptoms, setSymptoms] = useState<CaseSymptom[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [sessions, setSessions] = useState<RepertorizationSession[]>([]);

  // Add symptom modal
  const [showSymptomModal, setShowSymptomModal] = useState(false);
  const [symptomText, setSymptomText] = useState('');
  const [symptomCategory, setSymptomCategory] = useState<string | null>(null);
  const [symptomIntensity, setSymptomIntensity] = useState(2);
  const [symptomIsChar, setSymptomIsChar] = useState(false);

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
    const [c, syms, rxs, fus, sess] = await Promise.all([
      db.getFirstAsync<Case>('SELECT * FROM cases WHERE id = ?', [id]),
      db.getAllAsync<CaseSymptom>('SELECT * FROM case_symptoms WHERE case_id = ? ORDER BY sort_order, created_at', [id]),
      db.getAllAsync<Prescription>('SELECT * FROM prescriptions WHERE case_id = ? ORDER BY prescribed_at DESC', [id]),
      db.getAllAsync<FollowUp>('SELECT * FROM follow_ups WHERE case_id = ? ORDER BY date DESC', [id]),
      db.getAllAsync<RepertorizationSession>('SELECT * FROM repertorization_sessions WHERE case_id = ? ORDER BY created_at DESC', [id]),
    ]);
    if (c) {
      setCas(c);
      setTitle(c.title ?? '');
      setComplaint(c.chief_complaint);
      setHistory(c.history ?? '');
      setObservations(c.observations ?? '');
      setAnalysis(c.analysis ?? '');
      setStatus(c.status);
      // Physical generals
      setThermal(c.thermal);
      setThirst(c.thirst);
      setAppetite(c.appetite);
      setSleepPattern(c.sleep_pattern);
      setPerspiration(c.perspiration);
      setDesires(c.desires ?? '');
      setAversions(c.aversions ?? '');
      // Mental
      setMentalState(c.mental_state ?? '');
      setFears(c.fears ?? '');
      setMood(c.mood ?? '');
    }
    setSymptoms(syms);
    setPrescriptions(rxs);
    setFollowUps(fus);
    setSessions(sess);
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
         thermal=?, thirst=?, appetite=?, sleep_pattern=?, perspiration=?, desires=?, aversions=?,
         mental_state=?, fears=?, mood=?, updated_at=datetime('now') WHERE id=?`,
        [
          title.trim() || null, complaint.trim(), history.trim() || null,
          observations.trim() || null, analysis.trim() || null, status,
          thermal, thirst, appetite, sleepPattern, perspiration,
          desires.trim() || null, aversions.trim() || null,
          mentalState.trim() || null, fears.trim() || null, mood.trim() || null,
          id,
        ]
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCase = () => {
    Alert.alert('Delete Case', 'This will permanently delete the case and all related data.', [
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

  const handleAddSymptom = async () => {
    if (!symptomText.trim()) {
      Alert.alert('Required', 'Symptom text is required.');
      return;
    }
    const maxSort = symptoms.length > 0 ? Math.max(...symptoms.map(s => s.sort_order)) + 1 : 0;
    await db.runAsync(
      `INSERT INTO case_symptoms (case_id, symptom_text, intensity, is_characteristic, category, sort_order) VALUES (?, ?, ?, ?, ?, ?)`,
      [id, symptomText.trim(), symptomIntensity, symptomIsChar ? 1 : 0, symptomCategory, maxSort]
    );
    setSymptomText('');
    setSymptomCategory(null);
    setSymptomIntensity(2);
    setSymptomIsChar(false);
    setShowSymptomModal(false);
    await load();
  };

  const handleDeleteSymptom = (symId: number) => {
    Alert.alert('Delete Symptom', 'Remove this symptom?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await db.runAsync('DELETE FROM case_symptoms WHERE id = ?', [symId]);
          await load();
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
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

          {/* Status selector */}
          <View style={styles.card}>
            <Text style={styles.sectionHeader}>STATUS</Text>
            <View style={styles.statusRow}>
              {STATUSES.map((s) => (
                <Pressable
                  key={s.value}
                  style={[styles.statusPill, status === s.value && { backgroundColor: s.color + '20', borderColor: s.color }]}
                  onPress={() => setStatus(s.value)}
                >
                  <View style={[styles.statusDot, { backgroundColor: s.color }]} />
                  <Text style={[styles.statusPillText, status === s.value && { color: s.color, fontWeight: '700' }]}>
                    {s.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Case details */}
          <View style={styles.card}>
            <Text style={styles.sectionHeader}>CASE DETAILS</Text>
            <EditableField label="Title" value={title} onChange={setTitle} />
            <EditableField label="Chief Complaint *" value={complaint} onChange={setComplaint} multiline />
            <EditableField label="History" value={history} onChange={setHistory} multiline />
            <EditableField label="Observations" value={observations} onChange={setObservations} multiline />
            <EditableField label="Analysis" value={analysis} onChange={setAnalysis} multiline />
          </View>

          {/* Case Symptoms */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.sectionHeader}>SYMPTOMS ({symptoms.length})</Text>
              <Pressable onPress={() => setShowSymptomModal(true)} style={styles.addBtn}>
                <Ionicons name="add" size={18} color={colors.primary[600]} />
                <Text style={styles.addBtnText}>Add</Text>
              </Pressable>
            </View>
            {symptoms.length === 0 ? (
              <Text style={styles.emptyNote}>No symptoms recorded. Tap + to add symptoms.</Text>
            ) : (
              symptoms.map((sym) => (
                <Pressable key={sym.id} style={styles.symptomRow} onLongPress={() => handleDeleteSymptom(sym.id)}>
                  <View style={styles.symptomLeft}>
                    {sym.is_characteristic ? (
                      <Ionicons name="star" size={14} color={colors.warning} />
                    ) : (
                      <View style={styles.symptomBullet} />
                    )}
                  </View>
                  <View style={styles.symptomBody}>
                    <Text style={styles.symptomText}>{sym.symptom_text}</Text>
                    <View style={styles.symptomMeta}>
                      {sym.category && <Text style={styles.symptomTag}>{sym.category}</Text>}
                      <Text style={styles.symptomIntensity}>Intensity: {sym.intensity}</Text>
                    </View>
                  </View>
                </Pressable>
              ))
            )}
          </View>

          {/* Physical Generals */}
          <View style={styles.card}>
            <Text style={styles.sectionHeader}>PHYSICAL GENERALS</Text>
            <PillSelector label="Thermal State" options={THERMAL_OPTIONS} value={thermal} onChange={setThermal} />
            <PillSelector label="Thirst" options={THIRST_OPTIONS} value={thirst} onChange={setThirst} />
            <PillSelector label="Appetite" options={APPETITE_OPTIONS} value={appetite} onChange={setAppetite} />
            <PillSelector label="Sleep" options={SLEEP_OPTIONS} value={sleepPattern} onChange={setSleepPattern} />
            <PillSelector label="Perspiration" options={PERSPIRATION_OPTIONS} value={perspiration} onChange={setPerspiration} />
            <EditableField label="Food Desires" value={desires} onChange={setDesires} placeholder="e.g., sweets, sour, spicy" />
            <EditableField label="Food Aversions" value={aversions} onChange={setAversions} placeholder="e.g., meat, milk, fat" />
          </View>

          {/* Mental/Emotional */}
          <View style={styles.card}>
            <Text style={styles.sectionHeader}>MENTAL / EMOTIONAL</Text>
            <EditableField label="Mental State" value={mentalState} onChange={setMentalState} multiline placeholder="General disposition, temperament..." />
            <EditableField label="Fears" value={fears} onChange={setFears} placeholder="e.g., dark, alone, death, disease" />
            <EditableField label="Mood" value={mood} onChange={setMood} placeholder="e.g., irritable, weepy, anxious" />
          </View>

          {/* Save button */}
          <Pressable style={[styles.saveBtn, saving && styles.saveBtnDisabled]} onPress={handleSave} disabled={saving}>
            {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveBtnText}>Save All Changes</Text>}
          </Pressable>

          {/* Linked Repertorization Sessions */}
          {sessions.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.sectionHeader}>REPERTORIZATION SESSIONS ({sessions.length})</Text>
              {sessions.map((sess) => (
                <Pressable
                  key={sess.id}
                  style={styles.sessionRow}
                  onPress={() => router.push({ pathname: '/(tabs)/repertorization/session/[sessionId]' as any, params: { sessionId: sess.id.toString() } })}
                >
                  <Ionicons name="calculator-outline" size={18} color={colors.primary[600]} />
                  <View style={styles.sessionBody}>
                    <Text style={styles.sessionTitle}>{sess.title || `Session #${sess.id}`}</Text>
                    <Text style={styles.sessionMeta}>{sess.method} · {new Date(sess.created_at).toLocaleDateString()}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.gray[400]} />
                </Pressable>
              ))}
            </View>
          )}

          {/* Prescriptions */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.sectionHeader}>PRESCRIPTIONS ({prescriptions.length})</Text>
              <Pressable onPress={() => setShowRxModal(true)} style={styles.addBtn}>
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
                    <Text style={styles.rxAbbrText}>{rx.remedy_abbr.slice(0, 4)}</Text>
                  </View>
                  <View style={styles.rxBody}>
                    <Text style={styles.rxAbbrFull}>{rx.remedy_abbr}</Text>
                    <Text style={styles.rxMeta}>{[rx.potency, rx.dosage].filter(Boolean).join(' · ') || 'No details'}</Text>
                    <Text style={styles.rxDate}>{new Date(rx.prescribed_at).toLocaleDateString()}</Text>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* Follow-ups */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.sectionHeader}>FOLLOW-UPS ({followUps.length})</Text>
              <Pressable onPress={() => setShowFuModal(true)} style={styles.addBtn}>
                <Ionicons name="add" size={18} color={colors.primary[600]} />
                <Text style={styles.addBtnText}>Add</Text>
              </Pressable>
            </View>
            {followUps.length === 0 ? (
              <Text style={styles.emptyNote}>No follow-ups recorded.</Text>
            ) : (
              followUps.map((fu) => (
                <View key={fu.id} style={styles.fuRow}>
                  <Text style={styles.fuDate}>{new Date(fu.date).toLocaleDateString()}</Text>
                  {fu.response && <Text style={styles.fuField}><Text style={styles.fuFieldLabel}>Response: </Text>{fu.response}</Text>}
                  {fu.notes && <Text style={styles.fuField}><Text style={styles.fuFieldLabel}>Notes: </Text>{fu.notes}</Text>}
                  {fu.next_action && <Text style={styles.fuField}><Text style={styles.fuFieldLabel}>Next action: </Text>{fu.next_action}</Text>}
                </View>
              ))
            )}
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Add Symptom Modal */}
      <Modal visible={showSymptomModal} transparent animationType="slide" onRequestClose={() => setShowSymptomModal(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={styles.modalBackdrop} onPress={() => setShowSymptomModal(false)} />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Symptom</Text>
            <TextInput
              style={[styles.input, styles.inputMulti]}
              placeholder="Symptom description *"
              placeholderTextColor={colors.gray[400]}
              value={symptomText}
              onChangeText={setSymptomText}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              autoFocus
            />
            <Text style={styles.modalLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              <View style={styles.pillRow}>
                {SYMPTOM_CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat}
                    style={[styles.pill, symptomCategory === cat && styles.pillActive]}
                    onPress={() => setSymptomCategory(symptomCategory === cat ? null : cat)}
                  >
                    <Text style={[styles.pillText, symptomCategory === cat && styles.pillTextActive]}>{cat}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
            <Text style={styles.modalLabel}>Intensity: {symptomIntensity}</Text>
            <View style={styles.intensityRow}>
              {[1, 2, 3].map((i) => (
                <Pressable
                  key={i}
                  style={[styles.intensityBtn, symptomIntensity === i && styles.intensityBtnActive]}
                  onPress={() => setSymptomIntensity(i)}
                >
                  <Text style={[styles.intensityBtnText, symptomIntensity === i && styles.intensityBtnTextActive]}>{i}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable style={styles.charToggle} onPress={() => setSymptomIsChar(!symptomIsChar)}>
              <Ionicons name={symptomIsChar ? 'checkbox' : 'square-outline'} size={22} color={colors.primary[600]} />
              <Text style={styles.charToggleText}>Mark as Characteristic Symptom</Text>
            </Pressable>
            <View style={styles.modalActions}>
              <Pressable style={styles.cancelBtn} onPress={() => setShowSymptomModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.primaryBtn} onPress={handleAddSymptom}>
                <Text style={styles.primaryBtnText}>Add</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add Prescription Modal */}
      <Modal visible={showRxModal} transparent animationType="slide" onRequestClose={() => setShowRxModal(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={styles.modalBackdrop} onPress={() => setShowRxModal(false)} />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Prescription</Text>
            <TextInput
              style={styles.input}
              placeholder="Remedy abbreviation * (e.g. Ars, Bell)"
              placeholderTextColor={colors.gray[400]}
              value={rxAbbr}
              onChangeText={setRxAbbr}
              autoCapitalize="words"
              autoFocus
            />
            <View style={styles.inputRow}>
              <TextInput style={[styles.input, styles.inputHalf]} placeholder="Potency (e.g. 30C)" placeholderTextColor={colors.gray[400]} value={rxPotency} onChangeText={setRxPotency} />
              <TextInput style={[styles.input, styles.inputHalf]} placeholder="Dosage" placeholderTextColor={colors.gray[400]} value={rxDosage} onChangeText={setRxDosage} />
            </View>
            <View style={styles.modalActions}>
              <Pressable style={styles.cancelBtn} onPress={() => setShowRxModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.primaryBtn} onPress={handleAddPrescription}>
                <Text style={styles.primaryBtnText}>Add</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add Follow-up Modal */}
      <Modal visible={showFuModal} transparent animationType="slide" onRequestClose={() => setShowFuModal(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={styles.modalBackdrop} onPress={() => setShowFuModal(false)} />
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
            <TextInput style={styles.input} placeholder="Next action" placeholderTextColor={colors.gray[400]} value={fuNextAction} onChangeText={setFuNextAction} />
            <View style={styles.modalActions}>
              <Pressable style={styles.cancelBtn} onPress={() => setShowFuModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.primaryBtn} onPress={handleAddFollowUp}>
                <Text style={styles.primaryBtnText}>Add</Text>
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
  content: { padding: 12, gap: 12 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  errorText: { fontSize: 16, color: colors.gray[500] },
  headerBtn: { padding: 4, marginRight: 4 },
  card: {
    backgroundColor: colors.background.light,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray[200],
    padding: 14,
  },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  sectionHeader: { fontSize: 11, fontWeight: '700', color: colors.gray[500], letterSpacing: 0.8, marginBottom: 10 },
  statusRow: { flexDirection: 'row', gap: 8 },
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
  fieldLabel: { fontSize: 11, fontWeight: '700', color: colors.gray[500], marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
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
  // Pills
  pillBlock: { marginBottom: 12 },
  pillLabel: { fontSize: 11, fontWeight: '700', color: colors.gray[500], marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  pillScroll: { marginHorizontal: -4 },
  pillRow: { flexDirection: 'row', gap: 6, paddingHorizontal: 4 },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.gray[300],
    backgroundColor: colors.surface.light,
  },
  pillActive: { backgroundColor: colors.primary[50], borderColor: colors.primary[400] },
  pillText: { fontSize: 13, color: colors.gray[600] },
  pillTextActive: { color: colors.primary[700], fontWeight: '600' },
  // Symptoms
  symptomRow: { flexDirection: 'row', paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.gray[200] },
  symptomLeft: { width: 24, alignItems: 'center', paddingTop: 2 },
  symptomBullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gray[400] },
  symptomBody: { flex: 1 },
  symptomText: { fontSize: 14, color: colors.gray[800], lineHeight: 20 },
  symptomMeta: { flexDirection: 'row', gap: 8, marginTop: 4 },
  symptomTag: { fontSize: 11, color: colors.primary[600], backgroundColor: colors.primary[50], paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  symptomIntensity: { fontSize: 11, color: colors.gray[500] },
  // Sessions
  sessionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.gray[200] },
  sessionBody: { flex: 1 },
  sessionTitle: { fontSize: 14, fontWeight: '600', color: colors.gray[800] },
  sessionMeta: { fontSize: 12, color: colors.gray[500], marginTop: 2 },
  // Prescriptions
  rxRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.gray[200] },
  rxAbbrBadge: { width: 44, height: 44, borderRadius: 8, backgroundColor: colors.primary[600], alignItems: 'center', justifyContent: 'center' },
  rxAbbrText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  rxBody: { flex: 1 },
  rxAbbrFull: { fontSize: 14, fontWeight: '700', color: colors.primary[700] },
  rxMeta: { fontSize: 12, color: colors.gray[600], marginTop: 1 },
  rxDate: { fontSize: 11, color: colors.gray[400], marginTop: 1 },
  // Follow-ups
  fuRow: { paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.gray[200] },
  fuDate: { fontSize: 12, fontWeight: '700', color: colors.primary[600], marginBottom: 3 },
  fuField: { fontSize: 13, color: colors.gray[700], lineHeight: 19, marginTop: 2 },
  fuFieldLabel: { fontWeight: '700', color: colors.gray[600] },
  // Buttons
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, backgroundColor: colors.primary[50], borderWidth: 1, borderColor: colors.primary[200] },
  addBtnText: { fontSize: 13, fontWeight: '600', color: colors.primary[600] },
  emptyNote: { fontSize: 13, color: colors.gray[400], fontStyle: 'italic', textAlign: 'center', paddingVertical: 8 },
  saveBtn: { backgroundColor: colors.primary[600], paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  modalCard: { backgroundColor: colors.background.light, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: colors.gray[900], marginBottom: 16 },
  modalLabel: { fontSize: 12, fontWeight: '600', color: colors.gray[600], marginBottom: 8, marginTop: 4 },
  input: { borderWidth: 1, borderColor: colors.gray[300], borderRadius: 10, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, color: colors.gray[900], marginBottom: 10, backgroundColor: colors.surface.light },
  inputMulti: { minHeight: 72, textAlignVertical: 'top' },
  inputRow: { flexDirection: 'row', gap: 10 },
  inputHalf: { flex: 1 },
  categoryScroll: { marginBottom: 12 },
  intensityRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  intensityBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.gray[300], alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface.light },
  intensityBtnActive: { backgroundColor: colors.primary[500], borderColor: colors.primary[500] },
  intensityBtnText: { fontSize: 16, fontWeight: '600', color: colors.gray[600] },
  intensityBtnTextActive: { color: '#fff' },
  charToggle: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 },
  charToggleText: { fontSize: 14, color: colors.gray[700] },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: { flex: 1, paddingVertical: 13, borderRadius: 10, borderWidth: 1, borderColor: colors.gray[300], alignItems: 'center' },
  cancelBtnText: { fontSize: 15, fontWeight: '600', color: colors.gray[700] },
  primaryBtn: { flex: 2, paddingVertical: 13, borderRadius: 10, backgroundColor: colors.primary[500], alignItems: 'center' },
  primaryBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
});
