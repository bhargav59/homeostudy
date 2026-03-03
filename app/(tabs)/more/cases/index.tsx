import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/src/theme/colors';
import { useUserDB } from '@/src/db/providers';
import type { Patient } from '@/src/db/types';

type PatientWithCaseCount = Patient & { case_count: number };

function PatientRow({
  patient,
  onPress,
}: {
  patient: PatientWithCaseCount;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={styles.row}
      onPress={onPress}
      android_ripple={{ color: colors.primary[50] }}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {patient.name.charAt(0).toUpperCase()}
        </Text>
      </View>
      <View style={styles.rowText}>
        <Text style={styles.patientName}>{patient.name}</Text>
        <Text style={styles.patientMeta}>
          {[
            patient.age ? `${patient.age} yrs` : null,
            patient.gender,
          ]
            .filter(Boolean)
            .join(' · ')}
          {patient.case_count > 0
            ? ` · ${patient.case_count} case${patient.case_count !== 1 ? 's' : ''}`
            : ' · No cases'}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.gray[400]} />
    </Pressable>
  );
}

export default function CasesScreen() {
  const db = useUserDB();
  const router = useRouter();
  const [patients, setPatients] = useState<PatientWithCaseCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [creating, setCreating] = useState(false);

  const loadPatients = useCallback(async () => {
    const rows = await db.getAllAsync<PatientWithCaseCount>(
      `SELECT p.*, COUNT(c.id) as case_count
       FROM patients p
       LEFT JOIN cases c ON c.patient_id = p.id
       GROUP BY p.id
       ORDER BY p.updated_at DESC`
    );
    setPatients(rows);
  }, [db]);

  useEffect(() => {
    setLoading(true);
    loadPatients().finally(() => setLoading(false));
  }, [loadPatients]);

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Patient name is required.');
      return;
    }
    setCreating(true);
    try {
      const result = await db.runAsync(
        `INSERT INTO patients (name, age, gender) VALUES (?, ?, ?)`,
        [
          name.trim(),
          age ? parseInt(age, 10) : null,
          gender.trim() || null,
        ]
      );
      setName('');
      setAge('');
      setGender('');
      setShowModal(false);
      await loadPatients();
      router.push({
        pathname: '/(tabs)/more/cases/[patientId]' as any,
        params: { patientId: result.lastInsertRowId.toString() },
      });
    } finally {
      setCreating(false);
    }
  };

  const renderItem = useCallback(
    ({ item }: { item: PatientWithCaseCount }) => (
      <PatientRow
        patient={item}
        onPress={() =>
          router.push({
            pathname: '/(tabs)/more/cases/[patientId]' as any,
            params: { patientId: item.id.toString() },
          })
        }
      />
    ),
    [router]
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Cases',
          headerRight: () => (
            <Pressable
              style={styles.addButton}
              onPress={() => setShowModal(true)}
            >
              <Ionicons name="add" size={26} color={colors.primary[600]} />
            </Pressable>
          ),
        }}
      />
      <View style={styles.container}>
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary[500]} />
          </View>
        ) : patients.length === 0 ? (
          <View style={styles.centered}>
            <Ionicons
              name="folder-open-outline"
              size={56}
              color={colors.gray[300]}
            />
            <Text style={styles.emptyTitle}>No patients yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap + to add your first patient
            </Text>
            <Pressable
              style={styles.createBtn}
              onPress={() => setShowModal(true)}
            >
              <Text style={styles.createBtnText}>Add Patient</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={patients}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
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
              <Text style={styles.modalTitle}>New Patient</Text>
              <TextInput
                style={styles.input}
                placeholder="Full name *"
                placeholderTextColor={colors.gray[400]}
                value={name}
                onChangeText={setName}
                autoFocus
              />
              <View style={styles.inputRow}>
                <TextInput
                  style={[styles.input, styles.inputHalf]}
                  placeholder="Age"
                  placeholderTextColor={colors.gray[400]}
                  value={age}
                  onChangeText={setAge}
                  keyboardType="numeric"
                />
                <TextInput
                  style={[styles.input, styles.inputHalf]}
                  placeholder="Gender"
                  placeholderTextColor={colors.gray[400]}
                  value={gender}
                  onChangeText={setGender}
                />
              </View>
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
                  onPress={handleCreate}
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
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.gray[500],
    marginTop: 8,
    textAlign: 'center',
  },
  createBtn: {
    marginTop: 20,
    backgroundColor: colors.primary[500],
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  createBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
  addButton: { marginRight: 4, padding: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.gray[200],
    backgroundColor: colors.background.light,
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary[700],
  },
  rowText: { flex: 1 },
  patientName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.gray[900],
  },
  patientMeta: {
    fontSize: 13,
    color: colors.gray[500],
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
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
  inputRow: { flexDirection: 'row', gap: 10 },
  inputHalf: { flex: 1, marginBottom: 10 },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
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
