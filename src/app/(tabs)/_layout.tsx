import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: '#0066FF',
                tabBarInactiveTintColor: '#64748B',
                tabBarStyle: {
                    height: 62,
                    paddingBottom: 8,
                    paddingTop: 6,
                    borderTopColor: '#E2E8F0',
                    backgroundColor: '#FFFFFF',
                },
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '600',
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Beranda',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={color as string} />
                    ),
                }}
            />
            <Tabs.Screen
                name="kategori"
                options={{
                    title: 'Kategori',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? 'book' : 'book-outline'} size={22} color={color as string} />
                    ),
                }}
            />
            <Tabs.Screen
                name="dipinjam"
                options={{
                    title: 'Dipinjam',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? 'bookmark' : 'bookmark-outline'} size={22} color={color as string} />
                    ),
                }}
            />
            <Tabs.Screen
                name="riwayat"
                options={{
                    title: 'Riwayat',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? 'time' : 'time-outline'} size={22} color={color as string} />
                    ),
                }}
            />
            <Tabs.Screen
                name="profil"
                options={{
                    title: 'Profil',
                    tabBarIcon: ({ color, focused }) => (
                        <Ionicons name={focused ? 'person' : 'person-outline'} size={22} color={color as string} />
                    ),
                }}
            />
        </Tabs>
    );
}