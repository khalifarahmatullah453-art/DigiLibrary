import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { supabase } from '../../../lib/supabase';
import { showAlert } from '../../../utils/alert';

export default function LoginScreen() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email.trim() || !password) {
            showAlert('Validasi', 'Email dan password wajib diisi.');
            return;
        }
        setLoading(true);
        const { error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
        });
        setLoading(false);

        if (error) {
            showAlert('Login Gagal', error.message);
        } else {
            router.replace('/(tabs)');
        }
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1, backgroundColor: '#FFFFFF' }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
                <View style={styles.logoWrap}>
                    <Ionicons name="book" size={64} color="#0066FF" />
                    <Text style={styles.brand}>DigiLibrary</Text>
                    <Text style={styles.tagline}>Baca lebih banyak, raih lebih jauh</Text>
                </View>

                <View style={styles.heroCard}>
                    <Ionicons name="library-outline" size={76} color="#0066FF" />
                    <Text style={styles.heroCaption}>Akses katalog & peminjaman digital kampus</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputBox}>
                        <Ionicons name="mail-outline" size={20} color="#64748B" />
                        <TextInput
                            style={styles.input}
                            placeholder="Email"
                            placeholderTextColor="#94A3B8"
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
                            placeholder="Password"
                            placeholderTextColor="#94A3B8"
                            secureTextEntry={!showPass}
                            value={password}
                            onChangeText={setPassword}
                        />
                        <Pressable onPress={() => setShowPass(!showPass)}>
                            <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color="#64748B" />
                        </Pressable>
                    </View>

                    <Pressable style={styles.btnPrimary} onPress={handleLogin} disabled={loading}>
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.btnPrimaryText}>Masuk</Text>
                        )}
                    </Pressable>

                    <View style={styles.footerRow}>
                        <Text style={styles.footerText}>Belum punya akun? </Text>
                        <Link href="/(auth)/register" asChild>
                            <Pressable>
                                <Text style={styles.footerLink}>Daftar di sini</Text>
                            </Pressable>
                        </Link>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    scroll: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 48,
        paddingBottom: 32,
        justifyContent: 'center',
    },
    logoWrap: {
        alignItems: 'center',
        marginBottom: 20,
    },
    brand: {
        fontSize: 30,
        fontWeight: '800',
        color: '#0066FF',
        marginTop: 6,
    },
    tagline: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
        marginTop: 4,
    },
    heroCard: {
        backgroundColor: '#EFF6FF',
        borderRadius: 20,
        paddingVertical: 24,
        paddingHorizontal: 16,
        alignItems: 'center',
        marginBottom: 24,
    },
    heroCaption: {
        marginTop: 8,
        fontSize: 13,
        color: '#1E40AF',
        fontWeight: '500',
    },
    form: {
        gap: 14,
    },
    inputBox: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 12,
        paddingHorizontal: 14,
        height: 50,
        backgroundColor: '#FFFFFF',
        gap: 10,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#0F172A',
    },
    btnPrimary: {
        backgroundColor: '#0066FF',
        height: 50,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 6,
    },
    btnPrimaryText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 10,
    },
    footerText: {
        color: '#64748B',
        fontSize: 14,
    },
    footerLink: {
        color: '#0066FF',
        fontSize: 14,
        fontWeight: '700',
    },
});