import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

type Props = {
    uri?: string | null;
    judul: string;
    penulis?: string;
    width?: number;
    height?: number;
};

const PALETTES = ['#1E3A8A', '#0F766E', '#6D28D9', '#B45309', '#BE123C', '#0369A1'];

export function BookCover({ uri, judul, penulis, width = 95, height = 140 }: Props) {
    const [error, setError] = useState(false);
    const bg = PALETTES[judul.length % PALETTES.length];

    if (uri && !error) {
        return (
            <Image
                source={{ uri }}
                style={[styles.image, { width, height }]}
                resizeMode="cover"
                onError={() => setError(true)}
            />
        );
    }

    return (
        <View style={[styles.fallback, { width, height, backgroundColor: bg }]}>
            <Text style={styles.title} numberOfLines={3}>
                {judul}
            </Text>
            {penulis ? (
                <Text style={styles.author} numberOfLines={1}>
                    {penulis}
                </Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    image: {
        borderRadius: 8,
        backgroundColor: '#E2E8F0',
    },
    fallback: {
        borderRadius: 8,
        padding: 8,
        justifyContent: 'space-between',
    },
    title: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 12,
    },
    author: {
        color: '#E2E8F0',
        fontSize: 10,
    },
});