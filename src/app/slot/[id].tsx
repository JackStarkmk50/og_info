import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  Alert,
  TextInput,
  Modal,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import {
  doc,
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  updateDoc,
  increment,
  serverTimestamp,
  orderBy,
  query,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import GameItem from '@/components/game-item';
import PlatformBadge from '@/components/platform-badge';

type SlotData = {
  name: string;
  group?: string;
  platform: 'ps4' | 'ps5' | 'pc';
  gameCount: number;
};

type Game = {
  id: string;
  title: string;
  coverUrl?: string;
};

const platforms: { key: 'ps4' | 'ps5' | 'pc'; label: string; icon: string; color: string }[] = [
  { key: 'ps4', label: 'PS4', icon: 'game-controller-outline', color: '#3B82F6' },
  { key: 'ps5', label: 'PS5', icon: 'game-controller',         color: '#8B5CF6' },
  { key: 'pc',  label: 'PC',  icon: 'desktop-outline',         color: '#10B981' },
];

const SHEET_BG = '#0D1520';
const INPUT_BG = '#111722';
const BORDER   = '#1E2A3A';

export default function SlotDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [slot, setSlot] = useState<SlotData | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalVisible, setModalVisible] = useState(false);
  const [newGameTitle, setNewGameTitle] = useState('');
  const [newGameImage, setNewGameImage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editGroup, setEditGroup] = useState('');
  const [editPlatform, setEditPlatform] = useState<'ps4' | 'ps5' | 'pc'>('ps5');
  const [updatingSlot, setUpdatingSlot] = useState(false);

  useEffect(() => {
    if (!id) return;

    const unsubscribeSlot = onSnapshot(doc(db, 'slots', id), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as SlotData;
        setSlot(data);
        setEditName(data.name);
        setEditGroup(data.group || 'General');
        setEditPlatform(data.platform);
      } else {
        Alert.alert('Not Found', 'This station does not exist.');
        router.back();
      }
    });

    const gamesQuery = query(collection(db, 'slots', id, 'games'), orderBy('addedAt', 'desc'));
    const unsubscribeGames = onSnapshot(
      gamesQuery,
      (snapshot) => {
        const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as Game[];
        setGames(data);
        setLoading(false);
      },
      (error) => {
        console.log('Games listener error:', error.message);
        setLoading(false);
      }
    );

    return () => { unsubscribeSlot(); unsubscribeGames(); };
  }, [id]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.4,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) {
      const base64Data = result.assets[0].base64;
      setNewGameImage(base64Data ? `data:image/jpeg;base64,${base64Data}` : result.assets[0].uri);
    }
  };

  const handleAddGame = async () => {
    const title = newGameTitle.trim();
    if (!title) { Alert.alert('Missing Title', 'Please enter a game title.'); return; }
    if (!id) return;
    setSaving(true);
    try {
      await addDoc(collection(db, 'slots', id, 'games'), {
        title,
        coverUrl: newGameImage || null,
        addedAt: serverTimestamp(),
        addedBy: 'staff',
      });
      await updateDoc(doc(db, 'slots', id), { gameCount: increment(1) });
      setNewGameTitle('');
      setNewGameImage(null);
      setModalVisible(false);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Could not add game.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSlot = async () => {
    const trimmedName = editName.trim();
    if (!trimmedName) { Alert.alert('Missing Name', 'Please enter a station name.'); return; }
    if (!id) return;
    setUpdatingSlot(true);
    try {
      await updateDoc(doc(db, 'slots', id), {
        name: trimmedName,
        group: editGroup.trim() || 'General',
        platform: editPlatform,
      });
      setEditModalVisible(false);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Could not update slot.');
    } finally {
      setUpdatingSlot(false);
    }
  };

  const handleDeleteGame = async (gameId: string) => {
    if (!id) return;
    Alert.alert('Remove Game', 'Remove this game from the library?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDoc(doc(db, 'slots', id, 'games', gameId));
            await updateDoc(doc(db, 'slots', id), { gameCount: increment(-1) });
          } catch (error: any) {
            Alert.alert('Error', error.message);
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: '#080C14' }}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  const activeCfg = platforms.find((p) => p.key === (slot?.platform ?? 'ps5'))!;

  return (
    <View className="flex-1" style={{ backgroundColor: '#080C14' }}>
      <SafeAreaView className="flex-1" edges={['top']}>

        {/* ── Header ── */}
        <View
          className="flex-row items-center px-4 pt-3 pb-4"
          style={{ borderBottomWidth: 1, borderBottomColor: '#1A2335' }}
        >
          <Pressable
            onPress={() => router.back()}
            className="rounded-xl p-2 -ml-1 mr-2 active:bg-white/5"
            hitSlop={8}
          >
            <Ionicons name="chevron-back" size={22} color="#EDF2FF" />
          </Pressable>

          <View className="flex-1 mr-3">
            <Text className="font-bold text-lg tracking-tight" style={{ color: '#EDF2FF' }} numberOfLines={1}>
              {slot?.name || 'Station'}
            </Text>
            <View className="flex-row items-center mt-0.5">
              <Ionicons name="location-outline" size={11} color="#3B5070" />
              <Text className="text-xs ml-1" style={{ color: '#3B5070' }} numberOfLines={1}>
                {slot?.group || 'General'}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => setEditModalVisible(true)}
            className="rounded-xl p-2 mr-2 active:opacity-70"
            style={{ backgroundColor: '#111722', borderWidth: 1, borderColor: BORDER }}
            hitSlop={8}
          >
            <Ionicons name="pencil" size={16} color="#3B82F6" />
          </Pressable>

          {slot?.platform && <PlatformBadge platform={slot.platform} size="md" />}
        </View>

        {/* ── Stats bar ── */}
        <View className="px-5 pt-4 pb-2">
          <View
            className="flex-row rounded-2xl overflow-hidden"
            style={{ backgroundColor: '#111722', borderWidth: 1, borderColor: BORDER }}
          >
            <View
              className="flex-1 flex-row items-center px-4 py-3"
              style={{ borderRightWidth: 1, borderRightColor: BORDER }}
            >
              <View
                className="w-7 h-7 rounded-lg items-center justify-center mr-2.5"
                style={{ backgroundColor: activeCfg.color + '18' }}
              >
                <Ionicons name={activeCfg.icon as any} size={14} color={activeCfg.color} />
              </View>
              <View>
                <Text className="font-bold text-sm" style={{ color: '#EDF2FF' }}>
                  {activeCfg.label}
                </Text>
                <Text className="text-[10px]" style={{ color: '#3B5070' }}>Platform</Text>
              </View>
            </View>
            <View className="flex-1 flex-row items-center px-4 py-3">
              <View
                className="w-7 h-7 rounded-lg items-center justify-center mr-2.5"
                style={{ backgroundColor: '#3B82F618' }}
              >
                <Ionicons name="disc-outline" size={14} color="#3B82F6" />
              </View>
              <View>
                <Text className="font-bold text-sm" style={{ color: '#EDF2FF' }}>
                  {games.length}
                </Text>
                <Text className="text-[10px]" style={{ color: '#3B5070' }}>
                  {games.length === 1 ? 'Game' : 'Games'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* ── Section label ── */}
        <View className="px-5 pt-5 pb-2">
          <Text
            className="text-[10px] font-bold uppercase tracking-[2px]"
            style={{ color: '#3B5070' }}
          >
            Game Library
          </Text>
        </View>

        {/* ── Games grid ── */}
        <FlatList
          data={games}
          keyExtractor={(item) => item.id}
          numColumns={3}
          columnWrapperStyle={{ justifyContent: 'flex-start', gap: 10 }}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100, flexGrow: 1 }}
          renderItem={({ item }) => (
            <GameItem
              title={item.title}
              coverUrl={item.coverUrl}
              onDelete={() => handleDeleteGame(item.id)}
            />
          )}
          ListEmptyComponent={() => (
            <View className="items-center py-16">
              <View
                className="w-16 h-16 rounded-full items-center justify-center mb-4"
                style={{ backgroundColor: '#111722', borderWidth: 1, borderColor: BORDER }}
              >
                <Ionicons name="disc-outline" size={28} color="#253045" />
              </View>
              <Text className="font-bold text-base mb-1" style={{ color: '#EDF2FF' }}>
                No Games Yet
              </Text>
              <Text className="text-sm text-center px-8" style={{ color: '#3B5070' }}>
                Tap the + button to add games to this station
              </Text>
            </View>
          )}
          showsVerticalScrollIndicator={false}
        />

        {/* ── FAB ── */}
        <View className="absolute bottom-6 right-5">
          <Pressable
            onPress={() => setModalVisible(true)}
            className="w-14 h-14 rounded-full items-center justify-center active:scale-95"
            style={{
              backgroundColor: '#3B82F6',
              shadowColor: '#3B82F6',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.4,
              shadowRadius: 12,
              elevation: 8,
            }}
          >
            <Ionicons name="add" size={28} color="#fff" />
          </Pressable>
        </View>
      </SafeAreaView>

      {/* ── Edit Slot Modal ── */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setEditModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 justify-end"
        >
          <View
            className="rounded-t-3xl px-6 pt-5 pb-10"
            style={{ backgroundColor: SHEET_BG, borderTopWidth: 1, borderTopColor: BORDER }}
          >
            <View
              className="w-10 h-1 rounded-full self-center mb-5"
              style={{ backgroundColor: BORDER }}
            />
            <Text className="font-bold text-lg mb-6" style={{ color: '#EDF2FF' }}>
              Edit Station
            </Text>

            <Text
              className="text-[10px] font-bold uppercase tracking-widest mb-2"
              style={{ color: '#3B5070' }}
            >
              Station Name
            </Text>
            <View
              className="rounded-2xl px-4 mb-4"
              style={{ backgroundColor: INPUT_BG, borderWidth: 1, borderColor: BORDER, height: 50 }}
            >
              <TextInput
                value={editName}
                onChangeText={setEditName}
                placeholder="e.g. Station 1"
                placeholderTextColor="#2D4060"
                style={{ flex: 1, color: '#EDF2FF', fontSize: 15, height: '100%' }}
              />
            </View>

            <Text
              className="text-[10px] font-bold uppercase tracking-widest mb-2"
              style={{ color: '#3B5070' }}
            >
              Zone / Group
            </Text>
            <View
              className="rounded-2xl px-4 mb-5"
              style={{ backgroundColor: INPUT_BG, borderWidth: 1, borderColor: BORDER, height: 50 }}
            >
              <TextInput
                value={editGroup}
                onChangeText={setEditGroup}
                placeholder="e.g. VIP Room, Main Hall"
                placeholderTextColor="#2D4060"
                style={{ flex: 1, color: '#EDF2FF', fontSize: 15, height: '100%' }}
              />
            </View>

            <Text
              className="text-[10px] font-bold uppercase tracking-widest mb-3"
              style={{ color: '#3B5070' }}
            >
              Platform
            </Text>
            <View className="flex-row mb-6" style={{ gap: 8 }}>
              {platforms.map((p) => {
                const isSelected = editPlatform === p.key;
                return (
                  <Pressable
                    key={p.key}
                    onPress={() => setEditPlatform(p.key)}
                    className="flex-1 rounded-2xl py-3.5 items-center"
                    style={{
                      backgroundColor: isSelected ? p.color + '18' : INPUT_BG,
                      borderWidth: 1,
                      borderColor: isSelected ? p.color + '50' : BORDER,
                    }}
                  >
                    <View className="mb-1.5">
                      <Ionicons
                        name={p.icon as any}
                        size={20}
                        color={isSelected ? p.color : '#3B5070'}
                      />
                    </View>
                    <Text
                      className="font-bold text-xs"
                      style={{ color: isSelected ? p.color : '#3B5070' }}
                    >
                      {p.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View className="flex-row" style={{ gap: 10 }}>
              <Pressable
                onPress={() => setEditModalVisible(false)}
                className="flex-1 rounded-2xl items-center justify-center"
                style={{ height: 50, backgroundColor: INPUT_BG, borderWidth: 1, borderColor: BORDER }}
              >
                <Text className="font-semibold" style={{ color: '#3B5070' }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleUpdateSlot}
                disabled={updatingSlot}
                className="flex-1 rounded-2xl items-center justify-center"
                style={{
                  height: 50,
                  backgroundColor: '#3B82F6',
                  opacity: updatingSlot ? 0.6 : 1,
                }}
              >
                <Text className="text-white font-bold">
                  {updatingSlot ? 'Saving…' : 'Save Changes'}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── Add Game Modal ── */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 justify-end"
        >
          <View
            className="rounded-t-3xl px-6 pt-5 pb-10"
            style={{ backgroundColor: SHEET_BG, borderTopWidth: 1, borderTopColor: BORDER }}
          >
            <View
              className="w-10 h-1 rounded-full self-center mb-5"
              style={{ backgroundColor: BORDER }}
            />
            <Text className="font-bold text-lg mb-6" style={{ color: '#EDF2FF' }}>
              Add Game
            </Text>

            <Text
              className="text-[10px] font-bold uppercase tracking-widest mb-2"
              style={{ color: '#3B5070' }}
            >
              Game Title
            </Text>
            <View
              className="rounded-2xl px-4 mb-5"
              style={{ backgroundColor: INPUT_BG, borderWidth: 1, borderColor: BORDER, height: 50 }}
            >
              <TextInput
                value={newGameTitle}
                onChangeText={setNewGameTitle}
                placeholder="e.g. God of War Ragnarök"
                placeholderTextColor="#2D4060"
                style={{ flex: 1, color: '#EDF2FF', fontSize: 15, height: '100%' }}
                autoFocus
              />
            </View>

            <Text
              className="text-[10px] font-bold uppercase tracking-widest mb-2"
              style={{ color: '#3B5070' }}
            >
              Cover Image
            </Text>
            <Pressable
              onPress={pickImage}
              className="self-center items-center justify-center rounded-2xl overflow-hidden mb-6"
              style={{
                backgroundColor: INPUT_BG,
                borderWidth: 1,
                borderColor: BORDER,
                borderStyle: 'dashed',
                width: 100,
                height: 150,
              }}
            >
              {newGameImage ? (
                <Image
                  source={{ uri: newGameImage }}
                  style={{ width: '100%', height: '100%' }}
                  contentFit="cover"
                />
              ) : (
                <View className="items-center">
                  <Ionicons name="camera-outline" size={24} color="#3B5070" />
                  <Text className="text-[10px] mt-2 text-center" style={{ color: '#3B5070' }}>
                    Tap to add cover
                  </Text>
                </View>
              )}
            </Pressable>

            <View className="flex-row" style={{ gap: 10 }}>
              <Pressable
                onPress={() => { setModalVisible(false); setNewGameTitle(''); setNewGameImage(null); }}
                className="flex-1 rounded-2xl items-center justify-center"
                style={{ height: 50, backgroundColor: INPUT_BG, borderWidth: 1, borderColor: BORDER }}
              >
                <Text className="font-semibold" style={{ color: '#3B5070' }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleAddGame}
                disabled={saving}
                className="flex-1 rounded-2xl items-center justify-center"
                style={{
                  height: 50,
                  backgroundColor: '#3B82F6',
                  opacity: saving ? 0.6 : 1,
                  shadowColor: '#3B82F6',
                  shadowOffset: { width: 0, height: 3 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 4,
                }}
              >
                <Text className="text-white font-bold">
                  {saving ? 'Saving…' : 'Add Game'}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
