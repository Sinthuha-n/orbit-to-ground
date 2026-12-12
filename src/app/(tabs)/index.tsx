import { Entrance, FocusInput as TextInput, MissionHero, ObservationSkeleton, SpringPressable as Pressable, TopicChip } from '@/components/space-ui';
import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ObservationCard } from '@/features/observations/components/observation-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, MinTouchTarget, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { useTheme } from '@/hooks/use-theme';
import { useGetEarthImageryQuery } from '@/features/observations/services/nasa-api';
import { NasaEarthObservation } from '@/features/observations/types/nasa';

const TOPIC_PRESETS = [
  'river delta',
  'glacier',
  'coral reef',
  'volcano',
  'aurora',
] as const;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { user, logout } = useAuthSession();

  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState<string>('river delta');

  const {
    data: observations = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetEarthImageryQuery(activeQuery);

  const containerPadding = {
    paddingTop: insets.top + Spacing.three,
    paddingBottom: insets.bottom + BottomTabInset + Spacing.four,
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  const handleSubmitSearch = () => {
    const trimmed = searchInput.trim();
    if (trimmed.length > 0) {
      setActiveQuery(trimmed);
    } else {
      setActiveQuery('river delta');
    }
  };

  const handleSelectTopic = (topic: string) => {
    setSearchInput(topic);
    setActiveQuery(topic);
  };

  const renderHeader = () => (
    <Entrance style={styles.header}>
      {/* Top Profile / Mission Row */}
      <View style={styles.topRow}>
        <View style={[styles.badge, { backgroundColor: theme.backgroundElement }]}>
          <Feather name="globe" size={13} color={theme.text} />
          <ThemedText type="code" style={styles.badgeText}>
            ORBIT / GROUND
          </ThemedText>
        </View>

        {user ? (
          <View style={styles.userSection}>
            <View style={[styles.userChip, { backgroundColor: theme.backgroundElement }]}>
              <Feather name="user" size={12} color={theme.text} />
              <ThemedText type="smallBold" numberOfLines={1} style={styles.userName}>
                {user.firstName} {user.lastName}
              </ThemedText>
            </View>

            <Pressable
              onPress={handleLogout}
              style={({ pressed }) => [
                styles.logoutButton,
                pressed && styles.buttonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Sign out of application">
              <Feather name="log-out" size={13} color="#FF8B9B" />
              <ThemedText style={styles.logoutText}>Sign Out</ThemedText>
            </Pressable>
          </View>
        ) : null}
      </View>

      {/* Personalised Welcome Section */}
      <ThemedText type="subtitle" style={styles.headingTitle}>
        Explore Earth
      </ThemedText>
      <ThemedText type="default" themeColor="textSecondary" style={styles.headingSubtitle}>
        {user ? `Welcome, ${user.firstName}! Explore Earth from orbit.` : 'Explore Earth from orbit'}
      </ThemedText>

      <MissionHero />

      {/* Search & Topic Filter */}
      <View
        style={[
          styles.searchBar,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: 'rgba(128, 128, 128, 0.2)',
          },
        ]}>
        <Feather name="search" size={16} color={theme.textSecondary} />
        <TextInput
          value={searchInput}
          onChangeText={setSearchInput}
          onSubmitEditing={handleSubmitSearch}
          placeholder="Search Earth imagery…"
          placeholderTextColor={theme.textSecondary}
          returnKeyType="search"
          style={[styles.searchInput, { color: theme.text }]}
          accessibilityLabel="Search NASA Earth imagery"
        />
        {searchInput.length > 0 ? (
          <Pressable
            onPress={() => {
              setSearchInput('');
              setActiveQuery('river delta');
            }}
            style={styles.clearSearchButton}
            accessibilityRole="button"
            accessibilityLabel="Clear search query">
            <Feather name="x" size={16} color={theme.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.topicsRow}>
        {TOPIC_PRESETS.map((topic) => {
          const isSelected = activeQuery.toLowerCase() === topic.toLowerCase();
          return (
            <TopicChip key={topic} label={topic} selected={isSelected} onPress={() => handleSelectTopic(topic)} />
          );
        })}
      </ScrollView>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
        <ThemedText type="smallBold">Discoveries from orbit</ThemedText>
        <ThemedText type="code" themeColor="textSecondary">{isFetching ? 'UPDATING' : `${observations.length} RESULTS`}</ThemedText>
      </View>
    </Entrance>
  );

  const errorMessage = error && 'status' in error
    ? `NASA service responded with status ${error.status}`
    : 'Could not connect to NASA imagery servers. Please verify your connection.';

  return (
    <ThemedView style={styles.screen}>
      <FlatList
        data={isError || isLoading ? [] : observations}
        keyExtractor={(item: NasaEarthObservation) => item.id}
        renderItem={({ item, index }) => <ObservationCard item={item} index={index} />}
        ListHeaderComponent={renderHeader()}
        ListEmptyComponent={isLoading ? <View><ObservationSkeleton /><ObservationSkeleton /></View> : (
          <Entrance style={[styles.stateBox, { backgroundColor: theme.backgroundElement }]}>
            <Feather name={isError ? 'wifi-off' : 'compass'} size={32} color={isError ? theme.danger : theme.accent} />
            <ThemedText style={styles.stateTitle}>{isError ? 'Unable to load observations' : 'A new discovery awaits'}</ThemedText>
            <ThemedText accessibilityLiveRegion="polite" themeColor="textSecondary" style={styles.stateDescription}>
              {isError ? errorMessage : `No Earth imagery matched “${activeQuery}”. Try another topic or search.`}
            </ThemedText>
            <Pressable onPress={() => refetch()} accessibilityLabel="Retry loading NASA observations" style={[styles.retryButton, { backgroundColor: theme.accent }]}>
              <Feather name="refresh-cw" size={16} color={theme.background} />
              <ThemedText style={{ color: theme.background, fontWeight: '700' }}>{isError ? 'Try again' : 'Refresh'}</ThemedText>
            </Pressable>
          </Entrance>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={[styles.listContent, containerPadding]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isFetching && !isLoading} onRefresh={() => { refetch(); }} tintColor={theme.accent} colors={[theme.accent]} />}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  listContent: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
  },
  header: {
    marginBottom: Spacing.four,
    gap: Spacing.two,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginBottom: Spacing.one,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.five,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  userChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two + Spacing.half,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.five,
    maxWidth: 160,
  },
  userName: {
    fontSize: 12,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.half,
    backgroundColor: 'rgba(229, 72, 77, 0.1)',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.five,
    minHeight: MinTouchTarget,
  },
  logoutText: {
    color: '#FF8B9B',
    fontSize: 12,
    fontWeight: '700',
  },
  headingTitle: {
    fontWeight: '800',
    fontSize: 30,
    lineHeight: 36,
  },
  headingSubtitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
    borderWidth: 1,
    minHeight: 46,
    marginTop: Spacing.one,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: Spacing.two,
  },
  clearSearchButton: {
    minWidth: MinTouchTarget,
    minHeight: MinTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topicsRow: {
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  separator: {
    height: Spacing.four,
  },
  stateBox: {
    marginTop: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.five,
    borderRadius: Spacing.four,
    gap: Spacing.two,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(128, 128, 128, 0.2)',
  },
  stateTitle: {
    fontWeight: '700',
    fontSize: 17,
    textAlign: 'center',
  },
  stateDescription: {
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 20,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    marginTop: Spacing.two,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.five,
    borderRadius: Spacing.five,
    minHeight: 48,
    minWidth: 140,
  },
  buttonPressed: {
    opacity: 0.75,
  },
});
