import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { House, ClipboardText, PlusCircle, UserCircle } from 'phosphor-react-native';
import { colors, spacingX } from '@/constants/theme';
import { scale } from '@/utils/styling';

export const BottomNavigationC: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();

  const tabIcon = {
    home: (isFocused: boolean) => (
      <House
        size={scale(28)}
        weight={isFocused ? 'fill' : 'regular'}
        color={isFocused ? colors.primary : colors.white}
      />
    ),

    tasks: (isFocused: boolean) => (
      <ClipboardText
        size={scale(28)}
        weight={isFocused ? 'fill' : 'regular'}
        color={isFocused ? colors.primary : colors.white}
      />
    ),

    calendar: (isFocused: boolean) => (
      <PlusCircle
        size={scale(28)}
        weight={isFocused ? 'fill' : 'regular'}
        color={isFocused ? colors.primary : colors.white}
      />
    ),

    profil: (isFocused: boolean) => (
      <UserCircle
        size={scale(28)}
        weight={isFocused ? 'fill' : 'regular'}
        color={isFocused ? colors.primary : colors.white}
      />
    ),
  };

  const isActive = (route: string) => pathname.includes(route);

  return (
    <View style={styles.bottomNav}>
      
      <TouchableOpacity
        style={styles.navItem}
        activeOpacity={0.7}
        onPress={() => router.push('/tabs_Chef/indexC')}
      >
        {tabIcon.home(pathname === '/tabs_Chef/indexC')}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.navItem}
        activeOpacity={0.7}
        onPress={() => router.push('/tabs_Chef/CreateTaskForm')}
      >
        {tabIcon.tasks(isActive('tasks'))}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.navItem}
        activeOpacity={0.7}
        onPress={() => router.push('/tabs_Chef/CreateProjectForm')}
      >
        {tabIcon.calendar(isActive('CreateProjectForm'))}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.navItem}
        activeOpacity={0.7}
        onPress={() => router.push('/tabs_Chef/profil')}
      >
        {tabIcon.profil(isActive('profil'))}
      </TouchableOpacity>

    </View>
  );
};

const styles = StyleSheet.create({
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#1A1A1A',
    paddingVertical: scale(15),
    paddingHorizontal: spacingX._30,
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#2A2A2A',
    borderTopLeftRadius: scale(25),
    borderTopRightRadius: scale(25),
    overflow: 'hidden',
  },
  navItem: {
    padding: scale(10),
  },
});
