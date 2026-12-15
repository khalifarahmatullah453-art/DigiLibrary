import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { BookCover } from '../../../components/BookCover';
import { useAuth } from '../../../context/AuthContext';
import { Book, supabase } from '../../../lib/supabase';

const CAT_CARDS = [
    { name: 'Fiksi', icon: 'shield', color: '#7C3AED', bg: '#F3E8FF' },
    { name: 'Pengembangan Diri', icon: 'bulb', color: '#16A34A', bg: '#DCFCE7' },
    { name: 'Teknologi', icon: 'hardware-chip', color: '#0066FF', bg: '#DBEAFE' },
    { name: 'Pendidikan', icon: 'school', color: '#0284C7', bg: '#E0F2FE' },
    { name: 'Sosial', icon: 'people', color: '#9333EA', bg: '#F3E8FF' },
    { name: 'Agama', icon: 'heart', color: '#E11D48', bg: '#FFE4E6' },
];

export default function KategoriScreen() {
    const router = useRouter();
    const { isAdmin } = useAuth();
    const params = useLocalSearchParams<{ initialCat?: string }>();
    const [books, setBooks] = useState<Book[]>([]);
    const [query, setQuery] = useState('');
    const [selectedCat, setSelectedCat] = useState<string>('Semua');
    const [searchBy, setSearchBy] = useState<'Semua' | 'Buku' | 'Penulis' | 'Kategori'>('Semua');
    const [sortMode, setSortMode] = useState<'default' | 'tersedia' | 'rating'>('default');
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        if (params.initialCat) {
            setSelectedCat(params.initialCat);
        }
    }, [params.initialCat]);

    const loadBooks = useCallback(async () => {
        const { data } = await supabase.from('books').select('*').order('id', { ascending: true });
        if (data) setBooks(data as Book[]);
        setRefreshing(false);
    }, []);

    useFocusEffect(
        useCallback(() => {
            loadBooks();
        }, [loadBooks])
    );

    const cycleFilter = () => {
        setSortMode((prev) =>
            prev === 'default' ? 'tersedia' : prev === 'tersedia' ? 'rating' : 'default'
        );
    };

    const filtered = useMemo(() => {
        const list = books.filter((b) => {
            if (selectedCat !== 'Semua' && b.kategori.toLowerCase() !== selectedCat.toLowerCase()) {
                return false;
            }
            if (sortMode === 'tersedia' && b.stok <= 0) {
                return false;
            }
            if (!query.trim()) return true;
            const q = query.toLowerCase();
            if (searchBy === 'Buku') return b.judul.toLowerCase().includes(q);
            if (searchBy === 'Penulis') return b.penulis.toLowerCase().includes(q);
            if (searchBy === 'Kategori') return b.kategori.toLowerCase().includes(q);
            return (
                b.judul.toLowerCase().includes(q) ||
                b.penulis.toLowerCase().includes(q) ||
                b.kategori.toLowerCase().includes(q)
            );
        });

        if (sortMode === 'rating') {
            return [...list].sort((a, b) => Number(b.rating) - Number(a.rating));
        }
        return list;
    }, [books, selectedCat, query, searchBy, sortMode]);

    const filterLabel =
        sortMode === 'tersedia' ? 'Stok Ada' : sortMode === 'rating' ? 'Rating Top' : 'Filter';

    return (
        <ScrollView
            style={styles.screen}
            contentContainerStyle={styles.content}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={() => {
                        setRefreshing(true);
                        loadBooks();
                    }}
                    tintColor="#0066FF"
                />
            }
        >
            <View style={styles.topRow}>
                <Text style={styles.headerTitle}>Kategori</Text>
                {isAdmin && (
                    <Pressable style={styles.addBtn} onPress={() => router.push('/buku/form')}>
                        <Ionicons name="add" size={18} color="#FFFFFF" />
                        <Text style={styles.addBtnText}>Tambah Buku</Text>
                    </Pressable>
                )}
            </View>

            {/* Search Box */}
            <View style={styles.searchBox}>
                <Ionicons name="search" size={18} color="#64748B" />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Cari judul, penulis, kategori..."
                    value={query}
                    onChangeText={setQuery}
                />
                {query !== '' && (
                    <Pressable onPress={() => setQuery('')}>
                        <Ionicons name="close-circle" size={18} color="#94A3B8" />
                    </Pressable>
                )}
            </View>

            {/* Filter Pills */}
            <View style={styles.pillRow}>
                {(['Semua', 'Buku', 'Penulis', 'Kategori'] as const).map((tab) => (
                    <Pressable
                        key={tab}
                        style={[styles.pill, searchBy === tab && styles.pillActive]}
                        onPress={() => setSearchBy(tab)}
                    >
                        <Text style={[styles.pillText, searchBy === tab && styles.pillTextActive]}>{tab}</Text>
                    </Pressable>
                ))}
            </View>

            {/* Grid Kategori */}
            <View style={styles.catHeader}>
                <Text style={styles.sectionTitle}>Kategori</Text>
                {selectedCat !== 'Semua' && (
                    <Pressable onPress={() => setSelectedCat('Semua')}>
                        <Text style={styles.resetCat}>Reset ({selectedCat})</Text>
                    </Pressable>
                )}
            </View>

            <View style={styles.grid}>
                {CAT_CARDS.map((c) => {
                    const count = books.filter((b) => b.kategori.toLowerCase() === c.name.toLowerCase()).length;
                    const active = selectedCat.toLowerCase() === c.name.toLowerCase();
                    return (
                        <Pressable
                            key={c.name}
                            style={[styles.gridCard, active && styles.gridCardActive]}
                            onPress={() => setSelectedCat(active ? 'Semua' : c.name)}
                        >
                            <View style={[styles.iconCircle, { backgroundColor: c.bg }]}>
                                <Ionicons name={c.icon as any} size={18} color={c.color} />
                            </View>
                            <Text style={styles.gridName} numberOfLines={1}>
                                {c.name}
                            </Text>
                            <Text style={styles.gridCount}>{count} Buku</Text>
                        </Pressable>
                    );
                })}
            </View>

            {/* Hasil Pencarian */}
            <View style={styles.resultHeader}>
                <View>
                    <Text style={styles.sectionTitle}>Hasil Pencarian</Text>
                    <Text style={styles.resultCount}>{filtered.length} Hasil ditemukan</Text>
                </View>
                <Pressable
                    style={[styles.filterBtn, sortMode !== 'default' && styles.filterBtnActive]}
                    onPress={cycleFilter}
                >
                    <Ionicons
                        name="filter"
                        size={15}
                        color={sortMode !== 'default' ? '#FFFFFF' : '#0066FF'}
                    />
                    <Text style={[styles.filterText, sortMode !== 'default' && { color: '#FFFFFF' }]}>
                        {filterLabel}
                    </Text>
                </Pressable>
            </View>

            {filtered.length === 0 ? (
                <View style={styles.emptyBox}>
                    <Ionicons name="search-outline" size={40} color="#94A3B8" />
                    <Text style={styles.emptyText}>Tidak ada buku yang cocok dengan pencarian.</Text>
                </View>
            ) : (
                filtered.map((book) => (
                    <Pressable
                        key={book.id}
                        style={styles.bookRow}
                        onPress={() => router.push(`/buku/${book.id}`)}
                    >
                        <BookCover
                            uri={book.cover_url}
                            judul={book.judul}
                            penulis={book.penulis}
                            width={64}
                            height={92}
                        />
                        <View style={styles.bookInfo}>
                            <Text style={styles.bookTitle}>{book.judul}</Text>
                            <Text style={styles.bookAuthor}>{book.penulis}</Text>
                            <View style={styles.metaRow}>
                                <Text style={[styles.stockText, book.stok === 0 && { color: '#DC2626' }]}>
                                    {book.kategori} • {book.stok > 0 ? `Tersedia ${book.stok} eks` : 'Stok Habis'}
                                </Text>
                                <View style={styles.miniRating}>
                                    <Ionicons name="star" size={12} color="#FACC15" />
                                    <Text style={styles.miniRatingText}>{book.rating}</Text>
                                </View>
                            </View>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#64748B" />
                    </Pressable>
                ))
            )}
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
        marginBottom: 14,
    },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
    addBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#0066FF',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
        gap: 4,
    },
    addBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44,
        gap: 8,
        marginBottom: 12,
    },
    searchInput: { flex: 1, fontSize: 14, color: '#0F172A' },
    pillRow: { flexDirection: 'row', gap: 8, marginBottom: 18 },
    pill: {
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: '#F1F5F9',
    },
    pillActive: { backgroundColor: '#0066FF' },
    pillText: { fontSize: 13, fontWeight: '600', color: '#475569' },
    pillTextActive: { color: '#FFFFFF' },
    catHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
    resetCat: { fontSize: 12, color: '#0066FF', fontWeight: '600' },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 10,
        marginBottom: 20,
    },
    gridCard: {
        width: '31%',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 14,
        padding: 10,
        backgroundColor: '#FFFFFF',
    },
    gridCardActive: {
        borderColor: '#0066FF',
        backgroundColor: '#EFF6FF',
    },
    iconCircle: {
        width: 34,
        height: 34,
        borderRadius: 17,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    gridName: { fontSize: 13, fontWeight: '700', color: '#0F172A' },
    gridCount: { fontSize: 11, color: '#64748B', marginTop: 2 },
    resultHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    resultCount: { fontSize: 12, color: '#64748B', marginTop: 2 },
    filterBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 10,
    },
    filterBtnActive: { backgroundColor: '#0066FF' },
    filterText: { fontSize: 12, fontWeight: '700', color: '#0066FF' },
    emptyBox: { alignItems: 'center', paddingVertical: 32, gap: 8 },
    emptyText: { color: '#64748B', fontSize: 13 },
    bookRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 14,
        padding: 10,
        marginBottom: 10,
        gap: 12,
    },
    bookInfo: { flex: 1 },
    bookTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
    bookAuthor: { fontSize: 13, color: '#64748B', marginTop: 2 },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 6,
    },
    stockText: { fontSize: 11, color: '#0066FF', fontWeight: '600' },
    miniRating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    miniRatingText: { fontSize: 11, fontWeight: '700', color: '#334155' },
});