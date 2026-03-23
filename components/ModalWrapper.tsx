import { Platform, StyleSheet, View } from 'react-native';
import React from 'react';
import { colors, spacingY } from '@/constants/theme'; // Assurez-vous que le chemin est correct
import { ModalWrapperProps } from '@/types'; // Assurez-vous que le chemin et l'interface sont corrects

// Déterminer la plateforme une seule fois
const isIos = Platform.OS === 'ios';

// Définition du composant ModalWrapper
const ModalWrapper = ({
  style,
  children,
  bg = colors.neutral800,
}: ModalWrapperProps) => {
  return (
    <View style={[styles.container, { backgroundColor: bg }, style]}>
      {children}
    </View>
  );
};

export default ModalWrapper;

// Définition des styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: spacingY._15, 
    paddingBottom: isIos ? spacingY._20 : spacingY._10, 
  },
});