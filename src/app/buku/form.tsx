import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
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
import { supabase } from '../../../lib/supabase';
import { showAlert } from '../../../utils/alert';

const KATEGORI_LIST = ['Fiksi', 'Pendidikan', 'Teknologi', 'Agama', 'Sosial', 'Pengembangan Diri'];

export default function BookFormScreen() {
    const { id } = useLocalSearchParams<{ id?: string }>();
    const isEdit = Boolean(id);
    const router = useRouter();
    const { isAdmin } = useAuth();

    const [judul, setJudul] = useState('');
    const [penulis, setPenulis] = useState('');
    const [kategori, setKategori] = useState('Fiksi');
    const [stok, setStok] = useState('5');
    const [tipe, setTipe] = useState('Buku Cetak');
    const [coverUrl, setCoverUrl] = useState('');
    const [deskripsi, setDeskripsi] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!isAdmin) {
            showAlert('Akses Ditolak', 'Halaman ini khusus Admin.', () => router.back());
            return;
        }
        if (isEdit) {
            supabase
                .from('books')
                .select('*')
                .eq('id', Number(id))
                .single()
                .then(({ data }) => {
                    if (data) {
                        setJudul(data.judul);
                        setPenulis(data.penulis);
                        setKategori(data.kategori);
                        setStok(String(data.stok));
                        setTipe(data.tipe);
                        setCoverUrl(data.cover_url || '');
                        setDeskripsi(data.deskripsi);
                    }
                });
        }
    }, [id, isEdit, isAdmin]);

    const handleSave = async () => {
        const angkaStok = Number(stok);
        if (
            !judul.trim() ||
            !penulis.trim() ||
            !kategori.trim() ||
            !deskripsi.trim() ||
            Number.isNaN(angkaStok) ||
            angkaStok < 0
        ) {
            showAlert('Validasi', 'Judul, penulis, kategori, deskripsi, dan stok (>= 0) wajib diisi.');
            return;
        }

        setLoading(true);
        const payload = {
            judul: judul.trim(),
            penulis: penulis.trim(),
            kategori: kategori.trim(),
            stok: angkaStok,
            tipe: tipe.trim() || 'Buku Cetak',
            cover_url: coverUrl.trim() || null,
            deskripsi: deskripsi.trim(),
        };

        const { error } = isEdit
            ? await supabase.from('books').update(payload).eq('id', Number(id))
            : await supabase.from('books').insert(payload);

        setLoading(false);

        if (error) {
            showAlert('Gagal Menyimpan', error.message);
        } else {
            showAlert('Sukses', isEdit ? 'Data buku diperbarui.' : 'Buku baru ditambahkan.', () =>
                router.back()
            );
        }
    };

    return (
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
            <View style={styles.topBar}>
                <Pressable onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#0F172A" />
                </Pressable>
                <Text style={styles.title}>{isEdit ? 'Edit Data Buku' : 'Tambah Buku Baru'}</Text>
            </View>

            {/* Live Preview */}
            <View style={styles.previewBox}>
                <BookCover
                    uri={coverUrl.trim() || null}
                    judul={judul.trim() || 'Pratinjau Judul Buku'}
                    penulis={penulis.trim() || 'Nama Penulis'}
                    width={76}
                    height={110}
                />
                <View style={{ flex: 1 }}>
                    <Text style={styles.previewLabel}>PRATINJAU KARTU BUKU</Text>
                    <Text style={styles.previewTitle} numberOfLines={2}>
                        {judul.trim() || 'Judul Buku Akan Tampil di Sini'}
                    </Text>
                    <Text style={styles.previewAuthor}>{penulis.trim() || 'Penulis Buku'}</Text>
                    <Text style={styles.previewMeta}>
                        {kategori} • Stok: {stok || '0'} eks
                    </Text>
                </View>
            </View>

            <Text style={styles.label}>Judul Buku</Text>
            <TextInput
                style={styles.input}
                value={judul}
                onChangeText={setJudul}
                placeholder="Contoh: Laskar Pelangi"
            />

            <Text style={styles.label}>Penulis</Text>
            <TextInput
                style={styles.input}
                value={penulis}
                onChangeText={setPenulis}
                placeholder="Contoh: Andrea Hirata"
            />

            <Text style={styles.label}>Pilih Kategori</Text>
            <View style={styles.chipWrap}>
                {KATEGORI_LIST.map((cat) => (
                    <Pressable
                        key={cat}
                        style={[styles.chip, kategori === cat && styles.chipActive]}
                        onPress={() => setKategori(cat)}
                    >
                        <Text style={[styles.chipText, kategori === cat && styles.chipTextActive]}>{cat}</Text>
                    </Pressable>
                ))}
            </View>

            <Text style={styles.label}>Jumlah Stok (Eksemplar)</Text>
            <TextInput style={styles.input} value={stok} onChangeText={setStok} keyboardType="numeric" />

            <Text style={styles.label}>Tipe Buku</Text>
            <TextInput style={styles.input} value={tipe} onChangeText={setTipe} placeholder="Buku Cetak" />

            <Text style={styles.label}>URL Sampul (Opsional)</Text>
            <TextInput
                style={styles.input}
                value={coverUrl}
                onChangeText={setCoverUrl}
                placeholder="https://..."
                autoCapitalize="none"
            />

            <Text style={styles.label}>Deskripsi / Sinopsis</Text>
            <TextInput
                style={[styles.input, styles.textArea]}
                value={deskripsi}
                onChangeText={setDeskripsi}
                multiline
                numberOfLines={4}
                placeholder="Tuliskan ringkasan isi buku..."
            />

            <Pressable style={styles.btnPrimary} onPress={handleSave} disabled={loading}>
                {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                ) : (
                    <Text style={styles.btnText}>{isEdit ? 'Simpan Perubahan' : 'Tambahkan Buku'}</Text>
                )}
            </Pressable>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#FFFFFF' },
    content: { padding: 20, paddingBottom: 36 },
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8, marginBottom: 18 },
    title: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
    previewBox: {
        flexDirection: 'row',
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 16,
        padding: 12,
        gap: 14,
        marginBottom: 18,
        alignItems: 'center',
    },
    previewLabel: { fontSize: 10, fontWeight: '800', color: '#0066FF', marginBottom: 4 },
    previewTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
    previewAuthor: { fontSize: 12, color: '#64748B', marginTop: 2 },
    previewMeta: { fontSize: 11, color: '#334155', fontWeight: '600', marginTop: 6 },
    label: { fontSize: 13, fontWeight: '700', color: '#334155', marginBottom: 6 },
    input: {
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 11,
        fontSize: 14,
        marginBottom: 14,
        color: '#0F172A',
    },
    chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
    chip: {
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: '#F1F5F9',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    chipActive: { backgroundColor: '#0066FF', borderColor: '#0066FF' },
    chipText: { fontSize: 12, fontWeight: '600', color: '#475569' },
    chipTextActive: { color: '#FFFFFF' },
    textArea: { height: 100, textAlignVertical: 'top' },
    btnPrimary: {
        backgroundColor: '#0066FF',
        height: 50,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 8,
    },
    btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
});