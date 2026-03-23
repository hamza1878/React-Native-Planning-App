import { StyleSheet, Text, View } from "react-native";
import React from "react";
import Type from "./Typo"; 
import { HeaderProps } from "@/types"


const Header = ({ title = "", leftIcon, style }: HeaderProps) => { 
  return (
    <View style={styles.container}>
      <View style={styles.leftIcon}>
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
      </View>
      <Type 
        size={22}
        fontWeight={600}
        style={{
          textAlign: "center",
          width: leftIcon ? "82%" : "100%",
        }}
      >
        {title}
      </Type>
    </View>
  );
};

export default Header;

const styles = StyleSheet.create({
  container: {
    width:"100%",
    alignItems:"center",
    flexDirection:"row"
  },
  leftIcon: {
    alignSelf: 'flex-start'
  },
  // Le reste des styles est coupé
});