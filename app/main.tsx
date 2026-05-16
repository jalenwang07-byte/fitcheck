import React, { useRef, useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import PagerView from 'react-native-pager-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { HomePanel } from '../components/panels/HomePanel';
import { ClosetPanel } from '../components/panels/ClosetPanel';
import { FriendsPanel } from '../components/panels/FriendsPanel';
import { Colors } from '../constants/colors';

const TABS = [
  { icon: 'grid-outline' as const, activeIcon: 'grid' as const, label: 'Closet' },
  { icon: 'person-circle-outline' as const, activeIcon: 'person-circle' as const, label: 'Home' },
  { icon: 'people-outline' as const, activeIcon: 'people' as const, label: 'Friends' },
];

export default function MainScreen() {
  const pagerRef = useRef<PagerView>(null);
  const [activePage, setActivePage] = useState(1);
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <PagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={1}
        onPageSelected={(e) => setActivePage(e.nativeEvent.position)}
      >
        <View key="closet" style={styles.page}><ClosetPanel /></View>
        <View key="home" style={styles.page}><HomePanel /></View>
        <View key="friends" style={styles.page}><FriendsPanel /></View>
      </PagerView>

      <View style={[styles.tabBar, { paddingBottom: insets.bottom + 4 }]}>
        {TABS.map((tab, index) => {
          const active = activePage === index;
          return (
            <Pressable key={tab.label} style={styles.tab} onPress={() => pagerRef.current?.setPage(index)}>
              <Ionicons name={active ? tab.activeIcon : tab.icon} size={26} color={active ? Colors.black : Colors.gray400} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  pager: { flex: 1 },
  page: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.gray200,
    backgroundColor: Colors.white,
    paddingTop: 10,
  },
  tab: { flex: 1, alignItems: 'center', paddingBottom: 4 },
});
