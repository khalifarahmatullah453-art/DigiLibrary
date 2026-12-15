import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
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
import { Book, supabase } from '../../../lib/supabase';
import { showAlert, showConfirm } from '../../../utils/alert';

export default function DetailBukuScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { session, isAdmin } = useAuth();
    const [book, setBook] = useState<Book | null>(null);
    const [isBookmarked, setIsBookmarked] = useState(false);
    const [alreadyBorrowed, setAlreadyBorrowed] = useState(false);
    const [loading, setLoading] = useState(true);

    const loadDetail = useCallback(async () => {
        setLoading(true);
        const bookId = Number(id);
        const { data } = await supabase.from('books').select('*').eq('id', bookId).single();
        if (data) setBook(data as Book);

        if (session?.user) {
            const { data: bm } = await supabase
                .from('bookmarks')
                .select('id')
                .eq('user_id', session.user.id)
                .eq('book_id', bookId)
                .maybeSingle();
            setIsBookmarked(Boolean(bm));

            const { data: activeLoan } = await supabase
                .from('borrowings')
                .select('id')
                .eq('user_id', session.user.id)
                .eq('book_id', bookId)
                .eq('status', 'dipinjam')
                .maybeSingle();
            setAlreadyBorrowed(Boolean(activeLoan));
        }
        setLoading(false);
    }, [id, session]);

    useFocusEffect(
        useCallback(() => {
            loadDetail();
        }, [loadDetail])
    );

    const toggleBookmark = async () => {
        if (!session?.user || !book) return;
        if (isBookmarked) {
            await supabase
                .from('bookmarks')
                .delete()
                .eq('user_id', session.user.id)
                .eq('book_id', book.id);
            setIsBookmarked(false);
        } else {
            const { error } = await supabase
                .from('bookmarks')
                .insert({ user_id: session.user.id, book_id: book.id });
            if (!error) setIsBookmarked(true);
        }
    };

    const handleDeleteBook = () => {
        if (!book) return;
        showConfirm(
            'Hapus Buku',
            `Yakin ingin menghapus buku "${book.judul}" dari katalog?`,
            async () => {
                const { error } = await supabase.from('books').delete().eq('id', book.id);
                if (error) {
                    showAlert('Gagal Menghapus', error.message);
                } else {
                    showAlert('Berhasil', 'Buku telah dihapus.', () => router.replace('/(tabs)'));
                }
            },
            'Hapus'
        );
    };

    if (loading || !book) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#0066FF" />
            </View>
        );
    }

    return (
        <View style={styles.screen}>
            {/* Top Bar */}
            <View style={styles.topBar}>
                <Pressable onPress={() => router.back()} style={styles.iconBtn}>
                    <Ionicons name="arrow-back" size={24} color="#0F172A" />
                </Pressable>
                <View style={styles.topRight}>
                    <Pressable onPress={toggleBookmark} style={styles.iconBtn}>
                        <Ionicons
                            name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                            size={22}
                            color={isBookmarked ? '#0066FF' : '#0F172A'}
                        />
                    </Pressable>
                    {isAdmin && (
                        <Pressable
                            onPress={() => router.push({ pathname: '/buku/form', params: { id: String(book.id) } })}
                            style={styles.iconBtn}
                        >
                            <Ionicons name="ellipsis-vertical" size={22} color="#0F172A" />
                        </Pressable>
                    )}
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {/* Info Utama */}
                <View style={styles.heroRow}>
                    <BookCover
                        uri={book.cover_url}
                        judul={book.judul}
                        penulis={book.penulis}
                        width={120}
                        height={175}
                    />
                    <View style={styles.heroInfo}>
                        <Text style={styles.bookTitle}>{book.judul}</Text>
                        <Text style={styles.bookAuthor}>{book.penulis}</Text>

                        <View style={styles.ratingRow}>
                            <Ionicons name="star" size={16} color="#FACC15" />
                            <Text style={styles.ratingText}>
                                {book.rating} ({book.ulasan})
                            </Text>
                        </View>

                        <View style={styles.catBadge}>
                            <Text style={styles.catBadgeText}>{book.kategori}</Text>
                        </View>
                    </View>
                </View>

                {/* Deskripsi */}
                <Text style={styles.sectionTitle}>Deskripsi</Text>
                <Text style={styles.desc}>{book.deskripsi}</Text>

                {/* Kotak Stok & Tipe */}
                <View style={styles.metaGrid}>
                    <View style={styles.metaCard}>
                        <View style={styles.metaIconBox}>
                            <Ionicons name="book" size={20} color="#0066FF" />
                        </View>
                        <View>
                            <Text style={styles.metaLabel}>Tersedia</Text>
                            <Text style={styles.metaValue}>{book.stok} eksemplar</Text>
                        </View>
                    </View>

                    <View style={styles.metaCard}>
                        <View style={styles.metaIconBox}>
                            <Ionicons name="calendar" size={20} color="#0066FF" />
                        </View>
                        <View>
                            <Text style={styles.metaLabel}>Tipe</Text>
                            <Text style={styles.metaValue}>{book.tipe}</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Action Bar */}
            <View style={styles.bottomBar}>
                {isAdmin ? (
                    <View style={styles.adminActionRow}>
                        <Pressable
                            style={[styles.btnPrimary, { flex: 1 }]}
                            onPress={() => router.push({ pathname: '/buku/form', params: { id: String(book.id) } })}
                        >
                            <Text style={styles.btnText}>Edit Buku</Text>
                        </Pressable>
                        <Pressable style={styles.btnDelete} onPress={handleDeleteBook}>
                            <Text style={styles.btnText}>Hapus</Text>
                        </Pressable>
                    </View>
                ) : alreadyBorrowed ? (
                    <Pressable
                        style={[styles.btnPrimary, { backgroundColor: '#0F766E' }]}
                        onPress={() => router.push('/(tabs)/dipinjam')}
                    >
                        <Text style={styles.btnText}>Sedang Kamu Pinjam • Lihat</Text>
                    </Pressable>
                ) : (
                    <Pressable
                        style={[styles.btnPrimary, book.stok <= 0 && styles.btnDisabled]}
                        disabled={book.stok <= 0}
                        onPress={() =>
                            router.push({
                                pathname: '/peminjaman/konfirmasi',
                                params: { bookId: String(book.id) },
                            })
                        }
                    >
                        <Text style={styles.btnText}>
                            {book.stok > 0 ? 'Pinjam Buku' : 'Stok Tidak Tersedia'}
                        </Text>
                    </Pressable>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#FFFFFF' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 18,
        paddingTop: 18,
        paddingBottom: 10,
    },
    iconBtn: { padding: 4 },
    topRight: { flexDirection: 'row', gap: 14, alignItems: 'center' },
    content: { padding: 20, paddingBottom: 100 },
    heroRow: { flexDirection: 'row', gap: 18, marginBottom: 24 },
    heroInfo: { flex: 1, justifyContent: 'center' },
    bookTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
    bookAuthor: { fontSize: 14, color: '#64748B', marginTop: 4 },
    ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
    ratingText: { fontSize: 13, fontWeight: '600', color: '#1E293B' },
    catBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#DBEAFE',
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 10,
        marginTop: 12,
    },
    catBadgeText: { color: '#0F172A', fontWeight: '600', fontSize: 12 },
    sectionTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
    desc: { fontSize: 14, lineHeight: 22, color: '#475569', textAlign: 'justify', marginBottom: 22 },
    metaGrid: { flexDirection: 'row', gap: 12 },
    metaCard: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 14,
        padding: 12,
        gap: 10,
    },
    metaIconBox: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    metaLabel: { fontSize: 13, fontWeight: '700', color: '#0F172A' },
    metaValue: { fontSize: 12, color: '#64748B', marginTop: 2 },
    bottomBar: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        backgroundColor: '#FFFFFF',
    },
    adminActionRow: { flexDirection: 'row', gap: 10 },
    btnPrimary: {
        backgroundColor: '#0066FF',
        height: 50,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    btnDisabled: { backgroundColor: '#94A3B8' },
    btnDelete: {
        backgroundColor: '#DC2626',
        paddingHorizontal: 22,
        height: 50,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    btnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});