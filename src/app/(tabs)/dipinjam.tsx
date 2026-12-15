import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { BookCover } from '../../../components/BookCover';
import { useAuth } from '../../../context/AuthContext';
import { Borrowing, supabase } from '../../../lib/supabase';
import { formatTanggalID } from '../../../utils/alert';

function hitungSisaHari(batasKembali: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(batasKembali);
    due.setHours(0, 0, 0, 0);
    return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function DipinjamScreen() {
    const router = useRouter();
    const { isAdmin } = useAuth();
    const [tab, setTab] = useState<'aktif' | 'selesai'>('aktif');
    const [items, setItems] = useState<Borrowing[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadBorrowings = useCallback(async () => {
        const { data } = await supabase
            .from('borrowings')
            .select('*, books(*), profiles(nama, nim)')
            .order('id', { ascending: false });
        if (data) setItems(data as Borrowing[]);
        setLoading(false);
        setRefreshing(false);
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadBorrowings();
        }, [loadBorrowings])
    );

    const filtered = items.filter((item) =>
        tab === 'aktif' ? item.status === 'dipinjam' : item.status !== 'dipinjam'
    );

    return (
        <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.content}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={() => {
                        setRefreshing(true);
                        loadBorrowings();
                    }}
                    tintColor="#0066FF"
                />
            }
        >
            <Text style={styles.title}>{isAdmin ? 'Monitoring Peminjaman' : 'Buku Dipinjam'}</Text>

            {/* Segmented Control */}
            <View style={styles.segmentRow}>
                <Pressable
                    style={[styles.segmentBtn, tab === 'aktif' && styles.segmentActive]}
                    onPress={() => setTab('aktif')}
                >
                    <Text style={[styles.segmentText, tab === 'aktif' && styles.segmentTextActive]}>
                        Aktif ({items.filter((i) => i.status === 'dipinjam').length})
                    </Text>
                </Pressable>

                <Pressable
                    style={[styles.segmentBtn, tab === 'selesai' && styles.segmentActive]}
                    onPress={() => setTab('selesai')}
                >
                    <Text style={[styles.segmentText, tab === 'selesai' && styles.segmentTextActive]}>
                        Selesai ({items.filter((i) => i.status !== 'dipinjam').length})
                    </Text>
                </Pressable>
            </View>

            {loading ? (
                <ActivityIndicator color="#0066FF" style={{ marginTop: 24 }} />
            ) : filtered.length === 0 ? (
                <View style={styles.emptyBox}>
                    <Ionicons name="book-outline" size={44} color="#94A3B8" />
                    <Text style={styles.emptyText}>
                        {tab === 'aktif'
                            ? 'Tidak ada buku yang sedang dipinjam.'
                            : 'Belum ada peminjaman selesai.'}
                    </Text>
                </View>
            ) : (
                filtered.map((item) => {
                    const sisa = hitungSisaHari(item.batas_kembali);
                    return (
                        <Pressable
                            key={item.id}
                            style={styles.card}
                            onPress={() => {
                                if (tab === 'aktif') {
                                    router.push({
                                        pathname: '/peminjaman/pengembalian',
                                        params: { borrowId: String(item.id) },
                                    });
                                } else if (item.books?.id) {
                                    router.push(`/buku/${item.books.id}`);
                                }
                            }}
                        >
                            <BookCover
                                uri={item.books?.cover_url}
                                judul={item.books?.judul || 'Buku'}
                                penulis={item.books?.penulis}
                                width={72}
                                height={102}
                            />
                            <View style={styles.cardBody}>
                                <View style={styles.cardTop}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.bookTitle}>{item.books?.judul}</Text>
                                        <Text style={styles.bookAuthor}>{item.books?.penulis}</Text>
                                        {isAdmin && item.profiles && (
                                            <Text style={styles.borrowerInfo}>
                                                Peminjam: {item.profiles.nama} ({item.profiles.nim})
                                            </Text>
                                        )}
                                        <Text style={styles.dueText}>
                                            Batas: {formatTanggalID(item.batas_kembali)}
                                        </Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={18} color="#64748B" />
                                </View>

                                {tab === 'aktif' && (
                                    <View style={styles.actionRow}>
                                        <View
                                            style={[
                                                styles.daysBadge,
                                                sisa < 0 ? styles.daysLate : sisa <= 2 ? styles.daysWarn : styles.daysOk,
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.daysText,
                                                    sisa < 0
                                                        ? { color: '#DC2626' }
                                                        : sisa <= 2
                                                            ? { color: '#D97706' }
                                                            : { color: '#0066FF' },
                                                ]}
                                            >
                                                {sisa < 0 ? `Terlambat ${Math.abs(sisa)} hari` : `Sisa ${sisa} hari`}
                                            </Text>
                                        </View>

                                        <Pressable
                                            style={styles.returnBtn}
                                            onPress={() =>
                                                router.push({
                                                    pathname: '/peminjaman/pengembalian',
                                                    params: { borrowId: String(item.id) },
                                                })
                                            }
                                        >
                                            <Text style={styles.returnBtnText}>Kembalikan</Text>
                                        </Pressable>
                                    </View>
                                )}
                            </View>
                        </Pressable>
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
    segmentRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
    segmentBtn: {
        flex: 1,
        paddingVertical: 11,
        borderRadius: 24,
        backgroundColor: '#F1F5F9',
        alignItems: 'center',
    },
    segmentActive: { backgroundColor: '#0066FF' },
    segmentText: { fontWeight: '700', color: '#64748B', fontSize: 14 },
    segmentTextActive: { color: '#FFFFFF' },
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
        backgroundColor: '#FFFFFF',
    },
    cardBody: { flex: 1, justifyContent: 'space-between' },
    cardTop: { flexDirection: 'row', justifyContent: 'space-between' },
    bookTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
    bookAuthor: { fontSize: 13, color: '#64748B', marginTop: 2 },
    borrowerInfo: { fontSize: 11, color: '#0066FF', fontWeight: '600', marginTop: 4 },
    dueText: { fontSize: 11, color: '#475569', marginTop: 4 },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
    },
    daysBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    daysOk: { backgroundColor: '#EFF6FF' },
    daysWarn: { backgroundColor: '#FEF3C7' },
    daysLate: { backgroundColor: '#FEE2E2' },
    daysText: { fontSize: 11, fontWeight: '700' },
    returnBtn: {
        backgroundColor: '#0066FF',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 10,
    },
    returnBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});