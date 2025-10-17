import { Ionicons } from '@expo/vector-icons';
import { Slot, useRouter, useSegments } from 'expo-router';
import React, { useEffect } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { supabase } from '../../lib/supabase';

export default function TabsLayout() {
  const router = useRouter();
  const segments = useSegments();
  const currentTab = segments[segments.length - 1] || 'posts';
  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (mounted && !session) router.replace('/login');
    })();
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!session) router.replace('/login');
    });
    return () => { mounted = false; sub.subscription.unsubscribe(); };
  }, [router]);

  const navigateToTab = (tab: string) => {
    if (tab === 'posts') {
      router.push('/(tabs)/posts');
    } else if (tab === 'todos') {
      router.push('/(tabs)/todos');
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Header with elia.com */}
      <View style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
        backgroundColor: '#ffffff'
      }}>
        <Text style={{
          fontSize: 20,
          fontWeight: '600',
          color: '#111827',
        }}>a@a.com</Text>
        <TouchableOpacity
          style={{ padding: 8 }}
          onPress={async () => {
            await supabase.auth.signOut();
            router.replace('/login');
          }}
        >
          <Ionicons name="log-out-outline" size={22} color="#111827" />
        </TouchableOpacity>
      </View>

      {/* Top Navigation Tabs */}
      <View style={{
        flexDirection: 'row',
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
      }}>
        <TouchableOpacity
          style={{
            flex: 1,
            paddingVertical: 16,
            alignItems: 'center',
            borderBottomWidth: currentTab === 'posts' ? 2 : 0,
            borderBottomColor: '#111827',
          }}
          onPress={() => navigateToTab('posts')}
        >
          <Text style={{
            fontWeight: '600',
            color: currentTab === 'posts' ? '#111827' : '#6b7280',
          }}>
            Post
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            flex: 1,
            paddingVertical: 16,
            alignItems: 'center',
            borderBottomWidth: currentTab === 'todos' ? 2 : 0,
            borderBottomColor: '#111827',
          }}
          onPress={() => navigateToTab('todos')}
        >
          <Text style={{
            fontWeight: '600',
            color: currentTab === 'todos' ? '#111827' : '#6b7280',
          }}>
            To Do
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <Slot />
    </View>
  );
}
