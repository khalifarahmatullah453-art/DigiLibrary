import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { BookCover } from '../../../components/BookCover';
import { useAuth } from '../../../context/AuthContext';
import { Bookmark, supabase } from '../../../lib/supabase';
import { showAlert, showConfirm } from '../../../utils/alert';

export default function ProfilScreen() {
    const router = useRouter();
    const { profile, session, isAdmin, refreshProfile, signOut } = useAuth();
    const [editing, setEditing] = useState(false);
    const [nama, setNama] = useState('');
    const [nim, setNim] = useState('');
    const [saving, setSaving] = useState(false);
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);

    const loadBookmarks = useCallback(async () => {
        const { data } = await supabase
            .from('bookmarks')
            .select('*, books(*)')
            .order('id', { ascending: false });
        if (data) setBookmarks(data as Bookmark[]);
    }, []);

    useFocusEffect(
        useCallback(() => {
            if (profile) {
                setNama(profile.nama);
                setNim(profile.nim || '');
            }
            loadBookmarks();
        }, [profile, loadBookmarks])
    );

    const handleSaveProfile = async () => {
        if (!session?.user || !nama.trim()) {
            showAlert('Validasi', 'Nama lengkap tidak boleh kosong.');
            return;
        }
        setSaving(true);
        const { error } = await supabase
            .from('profiles')
            .update({ nama: nama.trim(), nim: nim.trim() || '-' })
            .eq('id', session.user.id);
        setSaving(false);

        if (error) {
            showAlert('Gagal', error.message);
        } else {
            await refreshProfile();
            setEditing(false);
            showAlert('Berhasil', 'Profil berhasil diperbarui.');
        }
    };

    const handleLogout = () => {
        showConfirm('Logout', 'Apakah Anda yakin ingin keluar dari DigiLibrary?', async () => {
            await signOut();
            router.replace('/(auth)/login');
        }, 'Logout');
    };

    return (
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
            <View style={styles.topRow}>
                <Text style={styles.title}>Profil Pengguna</Text>
                <Pressable style={styles.editChip} onPress={() => setEditing(!editing)}>
                    <Ionicons name={editing ? 'close' : 'create-outline'} size={16} color="#0066FF" />
                    <Text style={styles.editChipText}>{editing ? 'Batal' : 'Edit Profil'}</Text>
                </Pressable>
            </View>

            <View style={styles.profileCard}>
                <View style={styles.avatar}>
                    <Ionicons name="person" size={38} color="#FFFFFF" />
                </View>

                {editing ? (
                    <View style={styles.editForm}>
                        <TextInput
                            style={styles.input}
                            value={nama}
                            onChangeText={setNama}
                            placeholder="Nama Lengkap"
                        />
                        <TextInput
                            style={styles.input}
                            value={nim}
                            onChangeText={setNim}
                            placeholder="NIM / NIP"
                        />
                        <Pressable style={styles.saveBtn} onPress={handleSaveProfile} disabled={saving}>
                            {saving ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.saveBtnText}>Simpan Perubahan</Text>
                            )}
                        </Pressable>
                    </View>
                ) : (
                    <>
                        <Text style={styles.name}>{profile?.nama || 'Pengguna'}</Text>
                        <Text style={styles.email}>{profile?.email}</Text>
                        <View style={[styles.roleBadge, isAdmin ? styles.roleAdmin : styles.roleMhs]}>
                            <Text style={styles.roleText}>
                                {isAdmin ? 'ADMIN PUSTAKA' : `MAHASISWA • NIM ${profile?.nim || '-'}`}
                            </Text>
                        </View>
                    </>
                )}
            </View>

            {/* Buku Disimpan (Bookmark) */}
            <Text style={styles.sectionTitle}>Buku Disimpan ({bookmarks.length})</Text>
            {bookmarks.length === 0 ? (
                <View style={styles.emptyBookmark}>
                    <Text style={styles.emptyBookmarkText}>
                        Belum ada buku yang disimpan. Klik ikon bookmark di detail buku untuk menyimpan.
                    </Text>
                </View>
            ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 22 }}>
                    {bookmarks.map((bm) =>
                        bm.books ? (
                            <Pressable
                                key={bm.id}
                                style={styles.bmCard}
                                onPress={() => router.push(`/buku/${bm.books!.id}`)}
                            >
                                <BookCover
                                    uri={bm.books.cover_url}
                                    judul={bm.books.judul}
                                    penulis={bm.books.penulis}
                                    width={84}
                                    height={120}
                                />
                                <Text style={styles.bmTitle} numberOfLines={1}>
                                    {bm.books.judul}
                                </Text>
                            </Pressable>
                        ) : null
                    )}
                </ScrollView>
            )}

            <View style={styles.menuGroup}>
                {isAdmin && (
                    <Pressable style={styles.menuItem} onPress={() => router.push('/buku/form')}>
                        <View style={[styles.menuIcon, { backgroundColor: '#DBEAFE' }]}>
                            <Ionicons name="add-circle" size={22} color="#0066FF" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.menuTitle}>Tambah Buku Baru (Admin)</Text>
                            <Text style={styles.menuSub}>Input koleksi buku baru ke database</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
                    </Pressable>
                )}

                <Pressable style={styles.menuItem} onPress={() => router.push('/(tabs)/kategori')}>
                    <View style={[styles.menuIcon, { backgroundColor: '#DCFCE7' }]}>
                        <Ionicons name="library" size={22} color="#16A34A" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.menuTitle}>
                            {isAdmin ? 'Kelola Katalog Buku (Edit / Hapus)' : 'Jelajahi Katalog Buku'}
                        </Text>
                        <Text style={styles.menuSub}>
                            {isAdmin ? 'Pilih buku lalu ubah atau hapus data' : 'Cari dan pinjam buku tersedia'}
                        </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
                </Pressable>

                <Pressable style={styles.menuItem} onPress={() => router.push('/(tabs)/riwayat')}>
                    <View style={[styles.menuIcon, { backgroundColor: '#F3E8FF' }]}>
                        <Ionicons name="time" size={22} color="#7C3AED" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.menuTitle}>Riwayat Peminjaman</Text>
                        <Text style={styles.menuSub}>Lihat catatan peminjaman & pengembalian</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
                </Pressable>
            </View>

            <Pressable style={styles.logoutBtn} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
                <Text style={styles.logoutText}>Keluar (Logout)</Text>
            </Pressable>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#FFFFFF' },
    content: { padding: 20, paddingBottom: 32 },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 16,
    },
    title: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
    editChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
    },
    editChipText: { color: '#0066FF', fontWeight: '700', fontSize: 12 },
    profileCard: {
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 20,
        padding: 22,
        marginBottom: 22,
        backgroundColor: '#F8FAFC',
    },
    avatar: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: '#0066FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    editForm: { width: '100%', gap: 10, marginTop: 4 },
    input: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 10,
        paddingHorizontal: 12,
        height: 42,
        fontSize: 14,
    },
    saveBtn: {
        backgroundColor: '#0066FF',
        height: 42,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    saveBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
    name: { fontSize: 19, fontWeight: '800', color: '#0F172A' },
    email: { fontSize: 13, color: '#64748B', marginTop: 2 },
    roleBadge: {
        marginTop: 10,
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 12,
    },
    roleAdmin: { backgroundColor: '#DBEAFE' },
    roleMhs: { backgroundColor: '#DCFCE7' },
    roleText: { fontSize: 11, fontWeight: '800', color: '#1E293B' },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginBottom: 10 },
    emptyBookmark: {
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        padding: 14,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    emptyBookmarkText: { fontSize: 12, color: '#64748B', lineHeight: 18 },
    bmCard: { width: 92, marginRight: 10 },
    bmTitle: { fontSize: 12, fontWeight: '700', color: '#0F172A', marginTop: 5 },
    menuGroup: { gap: 12, marginBottom: 26 },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 14,
        padding: 14,
        gap: 12,
    },
    menuIcon: {
        width: 42,
        height: 42,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
    menuSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
    logoutBtn: {
        flexDirection: 'row',
        backgroundColor: '#DC2626',
        height: 50,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    logoutText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
});