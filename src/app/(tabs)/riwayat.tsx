import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { BookCover } from '../../../components/BookCover';
import { useAuth } from '../../../context/AuthContext';
import { Borrowing, supabase } from '../../../lib/supabase';
import { formatTanggalID, showAlert, showConfirm } from '../../../utils/alert';

export default function RiwayatScreen() {
    const { isAdmin } = useAuth();
    const [filter, setFilter] = useState<'Semua' | 'Dikembalikan' | 'Terlambat'>('Semua');
    const [items, setItems] = useState<Borrowing[]>([]);
    const [loading, setLoading] = useState(true);

    const loadHistory = useCallback(async () => {
        setLoading(true);
        const { data } = await supabase
            .from('borrowings')
            .select('*, books(*), profiles(nama, nim)')
            .neq('status', 'dipinjam')
            .order('id', { ascending: false });
        if (data) setItems(data as Borrowing[]);
        setLoading(false);
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadHistory();
        }, [loadHistory])
    );

    const handleDeleteHistory = (id: number, judul: string) => {
        showConfirm(
            'Hapus Riwayat',
            `Hapus catatan riwayat peminjaman "${judul}"?`,
            async () => {
                const { error } = await supabase.from('borrowings').delete().eq('id', id);
                if (error) {
                    showAlert('Gagal', error.message);
                } else {
                    loadHistory();
                }
            },
            'Hapus'
        );
    };

    const filtered = items.filter((item) => {
        if (filter === 'Semua') return true;
        return item.status.toLowerCase() === filter.toLowerCase();
    });

    return (
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
            <Text style={styles.title}>Riwayat Peminjaman</Text>

            <View style={styles.pillRow}>
                {(['Semua', 'Dikembalikan', 'Terlambat'] as const).map((tab) => (
                    <Pressable
                        key={tab}
                        style={[styles.pill, filter === tab && styles.pillActive]}
                        onPress={() => setFilter(tab)}
                    >
                        <Text style={[styles.pillText, filter === tab && styles.pillTextActive]}>{tab}</Text>
                    </Pressable>
                ))}
            </View>

            {loading ? (
                <ActivityIndicator color="#0066FF" style={{ marginTop: 24 }} />
            ) : filtered.length === 0 ? (
                <View style={styles.emptyBox}>
                    <Ionicons name="time-outline" size={44} color="#94A3B8" />
                    <Text style={styles.emptyText}>Belum ada riwayat pengembalian buku.</Text>
                </View>
            ) : (
                filtered.map((item) => {
                    const isLate = item.status === 'terlambat';
                    return (
                        <View key={item.id} style={styles.card}>
                            <BookCover
                                uri={item.books?.cover_url}
                                judul={item.books?.judul || 'Buku'}
                                penulis={item.books?.penulis}
                                width={68}
                                height={96}
                            />
                            <View style={styles.cardBody}>
                                <View style={styles.topRow}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.bookTitle}>{item.books?.judul}</Text>
                                        <Text style={styles.bookAuthor}>{item.books?.penulis}</Text>
                                        {isAdmin && item.profiles && (
                                            <Text style={styles.userTag}>Oleh: {item.profiles.nama}</Text>
                                        )}
                                    </View>

                                    <View style={[styles.badge, isLate ? styles.badgeRed : styles.badgeGreen]}>
                                        <Text style={styles.badgeText}>
                                            {isLate ? 'Terlambat' : 'Dikembalikan'}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.bottomRow}>
                                    <Text style={styles.dateText}>
                                        Pinjam: {formatTanggalID(item.tanggal_pinjam)} | Kembali:{' '}
                                        {formatTanggalID(item.tanggal_kembali)}
                                    </Text>
                                    <Pressable
                                        onPress={() => handleDeleteHistory(item.id, item.books?.judul || 'Buku')}
                                        style={{ padding: 4 }}
                                    >
                                        <Ionicons name="trash-outline" size={18} color="#EF4444" />
                                    </Pressable>
                                </View>
                            </View>
                        </View>
                    );
                })
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#FFFFFF' },
    content: { padding: 20, paddingBottom: 32 },
    title: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginTop: 8, marginBottom: 16 },
    pillRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
    pill: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F1F5F9',
    },
    pillActive: { backgroundColor: '#0066FF' },
    pillText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
    pillTextActive: { color: '#FFFFFF' },
    emptyBox: { alignItems: 'center', marginTop: 48, gap: 8 },
    emptyText: { color: '#64748B', fontSize: 14 },
    card: {
        flexDirection: 'row',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 16,
        padding: 12,
        marginBottom: 12,
        gap: 12,
    },
    cardBody: { flex: 1, justifyContent: 'space-between' },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 },
    bookTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
    bookAuthor: { fontSize: 12, color: '#64748B', marginTop: 2 },
    userTag: { fontSize: 11, color: '#0066FF', marginTop: 2 },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    badgeGreen: { backgroundColor: '#4ADE80' },
    badgeRed: { backgroundColor: '#F87171' },
    badgeText: { color: '#FFFFFF', fontWeight: '700', fontSize: 11 },
    bottomRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
    },
    dateText: { fontSize: 11, color: '#64748B', flex: 1 },
});