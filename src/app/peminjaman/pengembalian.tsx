import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { BookCover } from '../../../components/BookCover';
import { Borrowing, supabase } from '../../../lib/supabase';
import { formatTanggalID, showAlert } from '../../../utils/alert';

export default function PengembalianScreen() {
    const { borrowId } = useLocalSearchParams<{ borrowId: string }>();
    const router = useRouter();
    const [item, setItem] = useState<Borrowing | null>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        supabase
            .from('borrowings')
            .select('*, books(*)')
            .eq('id', Number(borrowId))
            .single()
            .then(({ data }) => {
                if (data) setItem(data as Borrowing);
            });
    }, [borrowId]);

    const handleReturn = async () => {
        if (!item) return;
        const todayStr = new Date().toISOString().split('T')[0];
        const isLate = todayStr > item.batas_kembali;

        setSubmitting(true);
        const { error } = await supabase
            .from('borrowings')
            .update({
                status: isLate ? 'terlambat' : 'dikembalikan',
                tanggal_kembali: todayStr,
            })
            .eq('id', item.id);
        setSubmitting(false);

        if (error) {
            showAlert('Gagal Mengembalikan', error.message);
        } else {
            showAlert('Berhasil', 'Buku telah dikembalikan dan stok diperbarui.', () =>
                router.replace('/(tabs)/riwayat')
            );
        }
    };

    if (!item) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#0066FF" />
            </View>
        );
    }

    return (
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
            <View style={styles.topBar}>
                <Pressable onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#0F172A" />
                </Pressable>
                <Text style={styles.title}>Pengembalian Buku</Text>
            </View>

            <View style={styles.bookBox}>
                <BookCover
                    uri={item.books?.cover_url}
                    judul={item.books?.judul || 'Buku'}
                    penulis={item.books?.penulis}
                    width={76}
                    height={110}
                />
                <View style={{ flex: 1, justifyContent: 'center' }}>
                    <Text style={styles.bookTitle}>{item.books?.judul}</Text>
                    <Text style={styles.bookAuthor}>{item.books?.penulis}</Text>
                </View>
            </View>

            <View style={styles.infoRow}>
                <View style={styles.iconSquare}>
                    <Ionicons name="calendar" size={20} color="#64748B" />
                </View>
                <View>
                    <Text style={styles.infoLabel}>Tanggal Pinjam</Text>
                    <Text style={styles.infoVal}>{formatTanggalID(item.tanggal_pinjam)}</Text>
                </View>
            </View>

            <View style={styles.infoRow}>
                <View style={styles.iconSquare}>
                    <Ionicons name="calendar" size={20} color="#64748B" />
                </View>
                <View>
                    <Text style={styles.infoLabel}>Batas Pengembalian</Text>
                    <Text style={styles.infoVal}>{formatTanggalID(item.batas_kembali)}</Text>
                </View>
            </View>

            <View style={styles.infoRow}>
                <View style={styles.iconSquare}>
                    <Ionicons name="book" size={20} color="#64748B" />
                </View>
                <View>
                    <Text style={styles.infoLabel}>Status</Text>
                    <Text style={styles.statusActive}>Dipinjam</Text>
                </View>
            </View>

            <View style={styles.noticeBox}>
                <Ionicons name="alert-circle" size={22} color="#0066FF" />
                <Text style={styles.noticeText}>
                    Apakah kamu yakin ingin mengembalikan buku ini?
                </Text>
            </View>

            <Pressable style={styles.btnPrimary} onPress={handleReturn} disabled={submitting}>
                {submitting ? (
                    <ActivityIndicator color="#FFFFFF" />
                ) : (
                    <Text style={styles.btnPrimaryText}>Ya, Kembalikan</Text>
                )}
            </Pressable>

            <Pressable style={styles.btnCancel} onPress={() => router.back()}>
                <Text style={styles.btnCancelText}>Batal</Text>
            </Pressable>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#FFFFFF' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    content: { padding: 20, paddingBottom: 32 },
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8, marginBottom: 20 },
    title: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
    bookBox: {
        flexDirection: 'row',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 16,
        padding: 14,
        gap: 14,
        marginBottom: 24,
    },
    bookTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
    bookAuthor: { fontSize: 13, color: '#64748B', marginTop: 4 },
    infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
    iconSquare: {
        width: 36,
        height: 36,
        borderRadius: 8,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoLabel: { fontSize: 13, color: '#64748B' },
    infoVal: { fontSize: 14, fontWeight: '700', color: '#0F172A', marginTop: 2 },
    statusActive: { fontSize: 14, fontWeight: '700', color: '#16A34A', marginTop: 2 },
    noticeBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#BFDBFE',
        borderRadius: 14,
        padding: 14,
        gap: 10,
        marginTop: 16,
        marginBottom: 20,
    },
    noticeText: { flex: 1, color: '#2563EB', fontSize: 13, fontWeight: '500' },
    btnPrimary: {
        backgroundColor: '#0066FF',
        height: 50,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    btnPrimaryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
    btnCancel: {
        borderWidth: 1,
        borderColor: '#93C5FD',
        height: 50,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    btnCancelText: { color: '#0066FF', fontWeight: '700', fontSize: 16 },
});