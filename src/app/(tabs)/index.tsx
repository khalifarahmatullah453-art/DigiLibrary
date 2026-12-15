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
import { Book, supabase } from '../../../lib/supabase';

const CATEGORIES = [
    { name: 'Fiksi', icon: 'book', bg: '#EFE6FF', color: '#7C3AED' },
    { name: 'Pendidikan', icon: 'school', bg: '#E0F2FE', color: '#0284C7' },
    { name: 'Teknologi', icon: 'hardware-chip', bg: '#DCFCE7', color: '#16A34A' },
    { name: 'Agama', icon: 'home', bg: '#FFEDD5', color: '#EA580C' },
    { name: 'Sosial', icon: 'people', bg: '#F3E8FF', color: '#9333EA' },
] as const;

export default function BerandaScreen() {
    const router = useRouter();
    const { profile, isAdmin } = useAuth();
    const [books, setBooks] = useState<Book[]>([]);
    const [stats, setStats] = useState({ aktif: 0, selesai: 0 });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = useCallback(async () => {
        const { data: bookData } = await supabase
            .from('books')
            .select('*')
            .order('id', { ascending: true });
        if (bookData) setBooks(bookData as Book[]);

        const { data: borrowData } = await supabase.from('borrowings').select('status');
        if (borrowData) {
            const aktif = borrowData.filter((b) => b.status === 'dipinjam').length;
            const selesai = borrowData.filter((b) => b.status !== 'dipinjam').length;
            setStats({ aktif, selesai });
        }
        setLoading(false);
        setRefreshing(false);
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    const totalStok = books.reduce((acc, b) => acc + b.stok, 0);

    return (
        <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.content}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#0066FF" />}
        >
            {/* Header */}
            <View style={styles.header}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.greeting}>Halo, {profile?.nama || 'Everyone'} 👋</Text>
                    <Text style={styles.subGreeting}>Selamat datang di DigiLibrary</Text>
                </View>
                <View style={styles.headerIcons}>
                    <Pressable style={styles.bellBtn} onPress={() => router.push('/(tabs)/dipinjam')}>
                        <Ionicons name="notifications-outline" size={22} color="#334155" />
                        {stats.aktif > 0 && <View style={styles.notifDot} />}
                    </Pressable>
                    <Pressable style={styles.avatarBtn} onPress={() => router.push('/(tabs)/profil')}>
                        <Ionicons name="person" size={20} color="#FFFFFF" />
                    </Pressable>
                </View>
            </View>

            {/* Dashboard Ringkas Admin */}
            {isAdmin && (
                <View style={styles.adminPanel}>
                    <View style={styles.adminHeaderRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.adminTitle}>Dashboard Admin Pustaka</Text>
                            <Text style={styles.adminSub}>Kelola katalog & pantau sirkulasi buku</Text>
                        </View>
                        <Pressable style={styles.adminAddBadge} onPress={() => router.push('/buku/form')}>
                            <Ionicons name="add" size={18} color="#FFFFFF" />
                            <Text style={styles.adminAddText}>Buku</Text>
                        </Pressable>
                    </View>

                    <View style={styles.statGrid}>
                        <View style={styles.statBox}>
                            <Text style={styles.statNum}>{books.length}</Text>
                            <Text style={styles.statLabel}>Judul</Text>
                        </View>
                        <View style={styles.statBox}>
                            <Text style={styles.statNum}>{totalStok}</Text>
                            <Text style={styles.statLabel}>Eksemplar</Text>
                        </View>
                        <View style={styles.statBox}>
                            <Text style={[styles.statNum, { color: '#0066FF' }]}>{stats.aktif}</Text>
                            <Text style={styles.statLabel}>Dipinjam</Text>
                        </View>
                        <View style={styles.statBox}>
                            <Text style={[styles.statNum, { color: '#16A34A' }]}>{stats.selesai}</Text>
                            <Text style={styles.statLabel}>Selesai</Text>
                        </View>
                    </View>
                </View>
            )}

            {/* Search Bar */}
            <Pressable style={styles.searchBar} onPress={() => router.push('/(tabs)/kategori')}>
                <Ionicons name="search" size={20} color="#64748B" />
                <Text style={styles.searchPlaceholder}>Cari buku, penulis, atau kategori...</Text>
            </Pressable>

            {/* Kategori */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Kategori</Text>
                <Pressable onPress={() => router.push('/(tabs)/kategori')}>
                    <Text style={styles.seeAll}>Lihat semua &gt;</Text>
                </Pressable>
            </View>

            <View style={styles.catRow}>
                {CATEGORIES.map((cat) => (
                    <Pressable
                        key={cat.name}
                        style={styles.catItem}
                        onPress={() =>
                            router.push({ pathname: '/(tabs)/kategori', params: { initialCat: cat.name } })
                        }
                    >
                        <View style={[styles.catBox, { backgroundColor: cat.bg }]}>
                            <Ionicons name={cat.icon as any} size={24} color={cat.color} />
                        </View>
                        <Text style={styles.catLabel} numberOfLines={1}>
                            {cat.name}
                        </Text>
                    </Pressable>
                ))}
            </View>

            {/* Buku Terbaru */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Buku Terbaru</Text>
                <Pressable onPress={() => router.push('/(tabs)/kategori')}>
                    <Text style={styles.seeAll}>Lihat semua &gt;</Text>
                </Pressable>
            </View>

            {loading ? (
                <ActivityIndicator color="#0066FF" style={{ marginVertical: 20 }} />
            ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
                    {books.map((book) => (
                        <Pressable
                            key={book.id}
                            style={styles.bookCard}
                            onPress={() => router.push(`/buku/${book.id}`)}
                        >
                            <View>
                                <BookCover
                                    uri={book.cover_url}
                                    judul={book.judul}
                                    penulis={book.penulis}
                                    width={106}
                                    height={152}
                                />
                                <View style={[styles.stockPill, book.stok === 0 && styles.stockEmpty]}>
                                    <Text style={styles.stockPillText}>
                                        {book.stok > 0 ? `${book.stok} eks` : 'Habis'}
                                    </Text>
                                </View>
                            </View>
                            <Text style={styles.bookTitle} numberOfLines={1}>
                                {book.judul}
                            </Text>
                            <Text style={styles.bookAuthor} numberOfLines={1}>
                                {book.penulis}
                            </Text>
                        </Pressable>
                    ))}
                </ScrollView>
            )}

            {/* Rekomendasi untuk kamu */}
            <View style={[styles.sectionHeader, { marginTop: 18 }]}>
                <Text style={styles.sectionTitle}>Rekomendasi untuk kamu</Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
                {[...books].reverse().map((book) => (
                    <Pressable
                        key={`rec-${book.id}`}
                        style={styles.bookCard}
                        onPress={() => router.push(`/buku/${book.id}`)}
                    >
                        <BookCover
                            uri={book.cover_url}
                            judul={book.judul}
                            penulis={book.penulis}
                            width={106}
                            height={152}
                        />
                        <Text style={styles.bookTitle} numberOfLines={1}>
                            {book.judul}
                        </Text>
                        <Text style={styles.bookAuthor} numberOfLines={1}>
                            {book.penulis}
                        </Text>
                    </Pressable>
                ))}
            </ScrollView>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#FFFFFF' },
    content: { padding: 20, paddingBottom: 32 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 18,
        marginTop: 8,
    },
    greeting: { fontSize: 21, fontWeight: '800', color: '#0F172A' },
    subGreeting: { fontSize: 13, color: '#64748B', marginTop: 2 },
    headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    bellBtn: { padding: 6, position: 'relative' },
    notifDot: {
        position: 'absolute',
        top: 6,
        right: 6,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#EF4444',
    },
    avatarBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#0066FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    adminPanel: {
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#BFDBFE',
        borderRadius: 16,
        padding: 14,
        marginBottom: 16,
    },
    adminHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    adminTitle: { fontSize: 14, fontWeight: '800', color: '#1E3A8A' },
    adminSub: { fontSize: 11, color: '#3B82F6', marginTop: 2 },
    adminAddBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#0066FF',
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 10,
        gap: 4,
    },
    adminAddText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
    statGrid: { flexDirection: 'row', gap: 8 },
    statBox: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        paddingVertical: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#DBEAFE',
    },
    statNum: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
    statLabel: { fontSize: 10, color: '#64748B', fontWeight: '600', marginTop: 1 },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
        borderRadius: 14,
        paddingHorizontal: 14,
        height: 46,
        gap: 10,
        marginBottom: 20,
    },
    searchPlaceholder: { color: '#64748B', fontSize: 14 },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
    seeAll: { fontSize: 13, fontWeight: '600', color: '#0066FF' },
    catRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 22,
    },
    catItem: { alignItems: 'center', width: '18%' },
    catBox: {
        width: 52,
        height: 52,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 6,
    },
    catLabel: { fontSize: 12, fontWeight: '600', color: '#1E293B' },
    hScroll: { marginHorizontal: -4 },
    bookCard: { width: 114, marginHorizontal: 4 },
    stockPill: {
        position: 'absolute',
        bottom: 6,
        right: 6,
        backgroundColor: 'rgba(15, 23, 42, 0.78)',
        paddingHorizontal: 7,
        paddingVertical: 2,
        borderRadius: 6,
    },
    stockEmpty: { backgroundColor: 'rgba(220, 38, 38, 0.9)' },
    stockPillText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
    bookTitle: { fontSize: 13, fontWeight: '700', color: '#0F172A', marginTop: 6 },
    bookAuthor: { fontSize: 11, color: '#64748B' },
});