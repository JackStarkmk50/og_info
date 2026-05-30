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

const platforms: { key: 'ps4' | 'ps5' | 'pc'; label: string; emoji: string; color: string }[] = [
  { key: 'ps4', label: 'PS4', emoji: '🎮', color: '#3B82F6' },
  { key: 'ps5', label: 'PS5', emoji: '🕹️', color: '#8B5CF6' },
  { key: 'pc', label: 'PC', emoji: '🖥️', color: '#10B981' },
];

export default function SlotDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [slot, setSlot] = useState<SlotData | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  // Add game modal
  const [modalVisible, setModalVisible] = useState(false);
  const [newGameTitle, setNewGameTitle] = useState('');
  const [newGameImage, setNewGameImage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Edit slot modal
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editGroup, setEditGroup] = useState('');
  const [editPlatform, setEditPlatform] = useState<'ps4' | 'ps5' | 'pc'>('ps5');
  const [updatingSlot, setUpdatingSlot] = useState(false);

  useEffect(() => {
    if (!id) return;

    // Subscribe to slot data in real-time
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

    // Subscribe to games list
    const gamesQuery = query(
      collection(db, 'slots', id, 'games'),
      orderBy('addedAt', 'desc')
    );
    const unsubscribeGames = onSnapshot(
      gamesQuery,
      (snapshot) => {
        const data = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as Game[];
        setGames(data);
        setLoading(false);
      },
      (error) => {
        console.log('Games listener error:', error.message);
        setLoading(false);
      }
    );

    return () => {
      unsubscribeSlot();
      unsubscribeGames();
    };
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
      if (base64Data) {
        setNewGameImage(`data:image/jpeg;base64,${base64Data}`);
      } else {
        setNewGameImage(result.assets[0].uri);
      }
    }
  };

  const handleAddGame = async () => {
    const title = newGameTitle.trim();
    if (!title) {
      Alert.alert('Missing Title', 'Please enter a game title.');
      return;
    }
    if (!id) return;

    setSaving(true);
    try {
      // Add game document directly with base64 image
      await addDoc(collection(db, 'slots', id, 'games'), {
        title,
        coverUrl: newGameImage || null,
        addedAt: serverTimestamp(),
        addedBy: 'staff',
      });

      // Update count
      await updateDoc(doc(db, 'slots', id), {
        gameCount: increment(1),
      });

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
    const trimmedGroup = editGroup.trim() || 'General';
    if (!trimmedName) {
      Alert.alert('Missing Name', 'Please enter a station name.');
      return;
    }
    if (!id) return;

    setUpdatingSlot(true);
    try {
      await updateDoc(doc(db, 'slots', id), {
        name: trimmedName,
        group: trimmedGroup,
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
    Alert.alert('Delete Game', 'Are you sure you want to remove this game?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDoc(doc(db, 'slots', id, 'games', gameId));
            await updateDoc(doc(db, 'slots', id), {
              gameCount: increment(-1),
            });
          } catch (error: any) {
            Alert.alert('Error', error.message);
          }
        },
      },
    ]);
  };

  const renderEmpty = () => (
    <View className="items-center py-16">
      <Text className="text-4xl mb-3">📀</Text>
      <Text className="text-white font-bold text-base mb-1">No Games Yet</Text>
      <Text className="text-slate-400 text-sm text-center px-8">
        Tap the + button to add games to this station
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View className="flex-1 bg-[#0F1117] items-center justify-center">
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0F1117]">
      <SafeAreaView className="flex-1" edges={['top']}>
        {/* Header */}
        <View className="flex-row items-center px-5 pt-3 pb-4">
          <Pressable
            onPress={() => router.back()}
            className="p-2 -ml-2 rounded-xl active:bg-white/5"
            hitSlop={8}
          >
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </Pressable>
          
          <View className="flex-1 ml-2 mr-2">
            <Text className="text-white text-xl font-bold" numberOfLines={1}>
              {slot?.name || 'Station'}
            </Text>
            <Text className="text-slate-400 text-xs mt-0.5" numberOfLines={1}>
              📍 {slot?.group || 'General'}
            </Text>
          </View>
          
          {/* Edit Slot Info Button */}
          <Pressable
            onPress={() => setEditModalVisible(true)}
            className="p-2 rounded-xl bg-[#1A1D27] border border-[#2A2D37] active:bg-[#3B82F6]/20 mr-2"
            hitSlop={8}
          >
            <Ionicons name="pencil" size={18} color="#3B82F6" />
          </Pressable>

          {slot?.platform && <PlatformBadge platform={slot.platform} size="md" />}
        </View>

        {/* Stats */}
        <View className="px-5 mb-4">
          <View className="bg-[#1A1D27] border border-[#2A2D37] rounded-xl px-4 py-3 flex-row items-center">
            <Ionicons name="disc-outline" size={16} color="#3B82F6" />
            <Text className="text-white font-semibold text-sm ml-2">
              {games.length} {games.length === 1 ? 'game' : 'games'} installed
            </Text>
          </View>
        </View>

        {/* Games List (3 columns) */}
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
          ListEmptyComponent={renderEmpty}
          showsVerticalScrollIndicator={false}
        />

        {/* FAB - Add Game */}
        <View className="absolute bottom-6 right-5">
          <Pressable
            onPress={() => setModalVisible(true)}
            className="bg-[#3B82F6] w-14 h-14 rounded-full items-center justify-center active:scale-95"
            style={{
              shadowColor: '#3B82F6',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8,
            }}
          >
            <Ionicons name="add" size={28} color="#fff" />
          </Pressable>
        </View>
      </SafeAreaView>

      {/* Edit Slot Modal */}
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
          <View className="bg-[#0F1117] border-t border-[#2A2D37] rounded-t-3xl px-6 pt-6 pb-10">
            {/* Handle */}
            <View className="w-10 h-1 bg-[#2A2D37] rounded-full self-center mb-5" />

            <Text className="text-white text-lg font-bold mb-5">Edit Station Details</Text>

            {/* Station Name */}
            <Text className="text-slate-300 text-sm font-semibold mb-2">Station Name</Text>
            <TextInput
              value={editName}
              onChangeText={setEditName}
              placeholder="e.g. Station 1"
              placeholderTextColor="#4A4D5A"
              className="bg-[#1A1D27] border border-[#2A2D37] text-white rounded-xl px-4 py-3.5 text-base mb-4"
            />

            {/* Group Name */}
            <Text className="text-slate-300 text-sm font-semibold mb-2">Group Section (Zone)</Text>
            <TextInput
              value={editGroup}
              onChangeText={setEditGroup}
              placeholder="e.g. VIP Room, Main Hall"
              placeholderTextColor="#4A4D5A"
              className="bg-[#1A1D27] border border-[#2A2D37] text-white rounded-xl px-4 py-3.5 text-base mb-4"
            />

            {/* Platform Selector */}
            <Text className="text-slate-300 text-sm font-semibold mb-3">Platform</Text>
            <View className="flex-row mb-6">
              {platforms.map((p) => {
                const isSelected = editPlatform === p.key;
                return (
                  <Pressable
                    key={p.key}
                    onPress={() => setEditPlatform(p.key)}
                    className={`flex-1 mr-2 last:mr-0 rounded-xl p-4 items-center border ${
                      isSelected ? 'border-opacity-50' : 'border-[#2A2D37] bg-[#1A1D27]'
                    }`}
                    style={
                      isSelected
                        ? {
                            backgroundColor: p.color + '15',
                            borderColor: p.color + '40',
                          }
                        : undefined
                    }
                  >
                    <Text className="text-2xl mb-1">{p.emoji}</Text>
                    <Text
                      className="font-bold text-xs"
                      style={{ color: isSelected ? p.color : '#94A3B8' }}
                    >
                      {p.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Actions */}
            <View className="flex-row">
              <Pressable
                onPress={() => setEditModalVisible(false)}
                className="flex-1 border border-[#2A2D37] rounded-xl py-3.5 items-center mr-3 active:opacity-80"
              >
                <Text className="text-slate-400 font-semibold">Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleUpdateSlot}
                disabled={updatingSlot}
                className="flex-1 bg-[#3B82F6] rounded-xl py-3.5 items-center active:opacity-80"
                style={{ opacity: updatingSlot ? 0.6 : 1 }}
              >
                <Text className="text-white font-bold">
                  {updatingSlot ? 'Saving...' : 'Save Changes'}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add Game Modal */}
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
          <View className="bg-[#0F1117] border-t border-[#2A2D37] rounded-t-3xl px-6 pt-6 pb-10">
            {/* Handle */}
            <View className="w-10 h-1 bg-[#2A2D37] rounded-full self-center mb-5" />

            <Text className="text-white text-lg font-bold mb-5">Add New Game</Text>

            {/* Game Title */}
            <Text className="text-slate-300 text-sm font-semibold mb-2">Game Title</Text>
            <TextInput
              value={newGameTitle}
              onChangeText={setNewGameTitle}
              placeholder="e.g. God of War Ragnarok"
              placeholderTextColor="#4A4D5A"
              className="bg-[#1A1D27] border border-[#2A2D37] text-white rounded-xl px-4 py-3.5 text-base mb-4"
              autoFocus
            />

            {/* Image Picker */}
            <Text className="text-slate-300 text-sm font-semibold mb-2">Cover Image</Text>
            <Pressable
              onPress={pickImage}
              className="bg-[#1A1D27] border border-[#2A2D37] border-dashed rounded-xl h-44 aspect-[2/3] self-center items-center justify-center mb-6 overflow-hidden"
            >
              {newGameImage ? (
                <Image
                  source={{ uri: newGameImage }}
                  style={{ width: '100%', height: '100%' }}
                  contentFit="cover"
                />
              ) : (
                <View className="items-center">
                  <Ionicons name="camera-outline" size={28} color="#64748B" />
                  <Text className="text-slate-400 text-xs mt-2 text-center">Tap to select image</Text>
                </View>
              )}
            </Pressable>

            {/* Actions */}
            <View className="flex-row">
              <Pressable
                onPress={() => {
                  setModalVisible(false);
                  setNewGameTitle('');
                  setNewGameImage(null);
                }}
                className="flex-1 border border-[#2A2D37] rounded-xl py-3.5 items-center mr-3 active:opacity-80"
              >
                <Text className="text-slate-400 font-semibold">Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleAddGame}
                disabled={saving}
                className="flex-1 bg-[#3B82F6] rounded-xl py-3.5 items-center active:opacity-80"
                style={{ opacity: saving ? 0.6 : 1 }}
              >
                <Text className="text-white font-bold">
                  {saving ? 'Saving...' : 'Add Game'}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
