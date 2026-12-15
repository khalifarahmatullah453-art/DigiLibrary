import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const rawUrl = (process.env.EXPO_PUBLIC_SUPABASE_URL || '').trim();
const supabaseUrl = rawUrl.replace(/\/(rest|auth)\/v1\/?$/, '').replace(/\/+$/, '');
const supabaseKey = (process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '').trim();

const customStorage = {
    getItem: (key: string) => {
        if (Platform.OS === 'web') {
            if (typeof window === 'undefined') return Promise.resolve(null);
            return Promise.resolve(window.localStorage.getItem(key));
        }
        return AsyncStorage.getItem(key);
    },
    setItem: (key: string, value: string) => {
        if (Platform.OS === 'web') {
            if (typeof window !== 'undefined') window.localStorage.setItem(key, value);
            return Promise.resolve();
        }
        return AsyncStorage.setItem(key, value);
    },
    removeItem: (key: string) => {
        if (Platform.OS === 'web') {
            if (typeof window !== 'undefined') window.localStorage.removeItem(key);
            return Promise.resolve();
        }
        return AsyncStorage.removeItem(key);
    },
};

export const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        storage: customStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});

export type Profile = {
    id: string;
    nama: string;
    nim: string;
    email: string;
    role: 'admin' | 'mahasiswa';
};

export type Book = {
    id: number;
    judul: string;
    penulis: string;
    kategori: string;
    deskripsi: string;
    stok: number;
    tipe: string;
    rating: number;
    ulasan: string;
    cover_url: string | null;
};

export type Borrowing = {
    id: number;
    user_id: string;
    book_id: number;
    tanggal_pinjam: string;
    batas_kembali: string;
    tanggal_kembali: string | null;
    status: 'dipinjam' | 'dikembalikan' | 'terlambat';
    books?: Book;
    profiles?: { nama: string; nim: string };
};

export type Bookmark = {
    id: number;
    user_id: string;
    book_id: number;
    books?: Book;
};