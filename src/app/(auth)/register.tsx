import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { supabase } from '../../../lib/supabase';
import { showAlert } from '../../../utils/alert';

export default function RegisterScreen() {
    const router = useRouter();
    const [nama, setNama] = useState('');
    const [nim, setNim] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<'mahasiswa' | 'admin'>('mahasiswa');
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!nama.trim() || !email.trim() || password.length < 6) {
            showAlert('Validasi', 'Nama, email, dan password (minimal 6 karakter) wajib diisi.');
            return;
        }

        setLoading(true);
        const { data, error } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
                data: {
                    nama: nama.trim(),
                    nim: nim.trim() || '-',
                    role,
                },
            },
        });
        setLoading(false);

        if (error) {
            showAlert('Registrasi Gagal', error.message);
            return;
        }

        if (data.session) {
            showAlert('Berhasil', 'Akun berhasil dibuat!', () => router.replace('/(tabs)'));
        } else {
            showAlert('Berhasil', 'Akun berhasil dibuat, silakan login.', () =>
                router.replace('/(auth)/login')
            );
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
                <Ionicons name="book" size={44} color="#0066FF" />
                <Text style={styles.title}>Daftar Akun DigiLibrary</Text>
                <Text style={styles.subtitle}>Lengkapi identitas untuk mulai mengakses perpustakaan</Text>
            </View>

            <View style={styles.form}>
                <View style={styles.inputBox}>
                    <Ionicons name="person-outline" size={20} color="#64748B" />
                    <TextInput
                        style={styles.input}
                        placeholder="Nama Lengkap"
                        value={nama}
                        onChangeText={setNama}
                    />
                </View>

                <View style={styles.inputBox}>
                    <Ionicons name="card-outline" size={20} color="#64748B" />
                    <TextInput
                        style={styles.input}
                        placeholder="NIM / NIP (Opsional untuk Admin)"
                        value={nim}
                        onChangeText={setNim}
                    />
                </View>

                <View style={styles.inputBox}>
                    <Ionicons name="mail-outline" size={20} color="#64748B" />
                    <TextInput
                        style={styles.input}
                        placeholder="Email"
                        autoCapitalize="none"
                        keyboardType="email-address"
                        value={email}
                        onChangeText={setEmail}
                    />
                </View>

                <View style={styles.inputBox}>
                    <Ionicons name="lock-closed-outline" size={20} color="#64748B" />
                    <TextInput
                        style={styles.input}
                        placeholder="Password (min. 6 karakter)"
                        secureTextEntry
                        value={password}
                        onChangeText={setPassword}
                    />
                </View>

                <Text style={styles.roleLabel}>Daftar Sebagai:</Text>
                <View style={styles.roleRow}>
                    <Pressable
                        style={[styles.rolePill, role === 'mahasiswa' && styles.rolePillActive]}
                        onPress={() => setRole('mahasiswa')}
                    >
                        <Ionicons
                            name="school-outline"
                            size={18}
                            color={role === 'mahasiswa' ? '#FFFFFF' : '#475569'}
                        />
                        <Text style={[styles.roleText, role === 'mahasiswa' && styles.roleTextActive]}>
                            Mahasiswa
                        </Text>
                    </Pressable>

                    <Pressable
                        style={[styles.rolePill, role === 'admin' && styles.rolePillActive]}
                        onPress={() => setRole('admin')}
                    >
                        <Ionicons
                            name="shield-checkmark-outline"
                            size={18}
                            color={role === 'admin' ? '#FFFFFF' : '#475569'}
                        />
                        <Text style={[styles.roleText, role === 'admin' && styles.roleTextActive]}>
                            Admin Pustaka
                        </Text>
                    </Pressable>
                </View>

                <Pressable style={styles.btnPrimary} onPress={handleRegister} disabled={loading}>
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.btnPrimaryText}>Daftar Sekarang</Text>
                    )}
                </Pressable>

                <View style={styles.footerRow}>
                    <Text style={styles.footerText}>Sudah punya akun? </Text>
                    <Link href="/(auth)/login" asChild>
                        <Pressable>
                            <Text style={styles.footerLink}>Masuk di sini</Text>
                        </Pressable>
                    </Link>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scroll: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingVertical: 36,
        justifyContent: 'center',
    },
    header: {
        alignItems: 'center',
        marginBottom: 24,
    },
    title: {
        fontSize: 22,
        fontWeight: '800',
        color: '#0F172A',
        marginTop: 8,
    },
    subtitle: {
        fontSize: 13,
        color: '#64748B',
        textAlign: 'center',
        marginTop: 4,
    },
    form: {
        gap: 12,
    },
    inputBox: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 12,
        paddingHorizontal: 14,
        height: 48,
        gap: 10,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#0F172A',
    },
    roleLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: '#334155',
        marginTop: 4,
    },
    roleRow: {
        flexDirection: 'row',
        gap: 10,
    },
    rolePill: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: '#F1F5F9',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    rolePillActive: {
        backgroundColor: '#0066FF',
        borderColor: '#0066FF',
    },
    roleText: {
        fontWeight: '600',
        color: '#475569',
    },
    roleTextActive: {
        color: '#FFFFFF',
    },
    btnPrimary: {
        backgroundColor: '#0066FF',
        height: 50,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 8,
    },
    btnPrimaryText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 8,
    },
    footerText: {
        color: '#64748B',
    },
    footerLink: {
        color: '#0066FF',
        fontWeight: '700',
    },
});