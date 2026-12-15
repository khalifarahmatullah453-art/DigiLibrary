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
import { useAuth } from '../../../context/AuthContext';
import { Book, supabase } from '../../../lib/supabase';
import { formatTanggalID, showAlert } from '../../../utils/alert';

export default function KonfirmasiPeminjamanScreen() {
    const { bookId } = useLocalSearchParams<{ bookId: string }>();
    const router = useRouter();
    const { session } = useAuth();
    const [book, setBook] = useState<Book | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const today = new Date();
    const due = new Date();
    due.setDate(today.getDate() + 7);

    const todayISO = today.toISOString().split('T')[0];
    const dueISO = due.toISOString().split('T')[0];

    useEffect(() => {
        supabase
            .from('books')
            .select('*')
            .eq('id', Number(bookId))
            .single()
            .then(({ data }) => {
                if (data) setBook(data as Book);
            });
    }, [bookId]);

    const handleConfirm = async () => {
        if (!session?.user || !book) return;
        if (book.stok <= 0) {
            showAlert('Stok Habis', 'Maaf, stok buku ini sudah habis.');
            return;
        }

        setSubmitting(true);
        const { error } = await supabase.from('borrowings').insert({
            user_id: session.user.id,
            book_id: book.id,
            tanggal_pinjam: todayISO,
            batas_kembali: dueISO,
            status: 'dipinjam',
        });
        setSubmitting(false);

        if (error) {
            showAlert('Gagal Meminjam', error.message);
        } else {
            showAlert('Berhasil', `Buku "${book.judul}" berhasil dipinjam!`, () =>
                router.replace('/(tabs)/dipinjam')
            );
        }
    };

    if (!book) {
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
                <Text style={styles.title}>Konfirmasi Peminjaman</Text>
            </View>

            {/* Book Card */}
            <View style={styles.bookBox}>
                <BookCover uri={book.cover_url} judul={book.judul} penulis={book.penulis} width={76} height={110} />
                <View style={{ flex: 1 }}>
                    <Text style={styles.bookTitle}>{book.judul}</Text>
                    <Text style={styles.bookAuthor}>{book.penulis}</Text>
                    <View style={styles.catOutline}>
                        <Text style={styles.catOutlineText}>{book.kategori}</Text>
                    </View>
                </View>
            </View>

            <Text style={styles.sectionTitle}>Informasi Peminjaman</Text>

            <View style={styles.infoRow}>
                <View style={styles.iconSquare}>
                    <Ionicons name="calendar" size={20} color="#64748B" />
                </View>
                <View>
                    <Text style={styles.infoLabel}>Tanggal Pinjam</Text>
                    <Text style={styles.infoVal}>{formatTanggalID(todayISO)}</Text>
                </View>
            </View>

            <View style={styles.infoRow}>
                <View style={styles.iconSquare}>
                    <Ionicons name="calendar" size={20} color="#64748B" />
                </View>
                <View>
                    <Text style={styles.infoLabel}>Batas Pengembalian</Text>
                    <Text style={styles.infoVal}>{formatTanggalID(dueISO)} (7 hari)</Text>
                </View>
            </View>

            <View style={styles.noticeBox}>
                <Ionicons name="alert-circle" size={22} color="#0066FF" />
                <Text style={styles.noticeText}>
                    Pastikan data sudah benar sebelum melanjutkan peminjaman.
                </Text>
            </View>

            <Pressable style={styles.btnPrimary} onPress={handleConfirm} disabled={submitting}>
                {submitting ? (
                    <ActivityIndicator color="#FFFFFF" />
                ) : (
                    <Text style={styles.btnPrimaryText}>Konfirmasi Pinjam</Text>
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
    bookAuthor: { fontSize: 13, color: '#64748B', marginTop: 2 },
    catOutline: {
        borderWidth: 1,
        borderColor: '#93C5FD',
        borderRadius: 8,
        paddingVertical: 6,
        paddingHorizontal: 12,
        alignSelf: 'flex-start',
        marginTop: 12,
    },
    catOutlineText: { color: '#0066FF', fontWeight: '600', fontSize: 12 },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginBottom: 14 },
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