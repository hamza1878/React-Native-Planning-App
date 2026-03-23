import ScreenWrapper from "@/components/ScreenWrapper";
import React from "react";
import { Image, StyleSheet, Text, Touchable, View } from "react-native";
import Typo from "@/components/Typo";
import { verticalScale } from "@/utils/styling";
import { colors,spacingX,spacingY } from "@/constants/theme";
import { TouchableOpacity } from "react-native";
import Button from "@/components/Button";
import Animated, { FadeIn } from 'react-native-reanimated';
import { useRouter } from "expo-router";




const Welcome = () => {
  const router = useRouter();
  return (
    <ScreenWrapper>
      <View style={styles.container}>
        {/*/login button*/}
        <View>
            <Animated.Image
                entering = {FadeIn.duration(500)}
                source={require("../../assets/images/task2.png")}
                style={styles.welcomeImage}
                resizeMode="contain"
                />
        </View>
        {/*/footer button*/}
        <View style={styles.footer}>
            <View style={{alignItems:'center'}} >
                <Typo size={30} fontWeight={"800"}>
                Explore all your tasks
                </Typo>
            </View>
               <View style={{alignItems:'center', gap:2}} >
                <Typo size={17} color={colors.textLight}>
                Track, Organize, and Validate tasks
                </Typo>
                <Typo size={17} color={colors.textLight}>
                 effortlessly within your team.
                </Typo>
            </View>
            <View style={styles.buttonContainer} >
                <Button style={styles.continueButton} onPress={()=> router.push('/auth/Login')}>
                  <Typo size={22} color={colors.neutral100} fontWeight={"600"}>Login In</Typo>
               </Button>
            </View>
              <View style={styles.buttonContainer}>
               <Button style={styles.cancelButton} onPress={()=> router.push('/auth/Register')}>
                  <Typo size={22} color={colors.neutral100} fontWeight={"600"}>Sign In</Typo>
               </Button>
            </View>
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default Welcome;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    paddingTop: spacingY._7,
  },
  welcomeImage: {
    width: "100%",
    height: verticalScale(300),
    alignSelf: "center", 
    marginTop: verticalScale(100),
  },
  loginButton: {
    alignSelf: "flex-end",
    marginRight: spacingX._20,
  },
  footer: {
    backgroundColor: colors.neutral900,
    alignItems: "center",
    paddingTop: verticalScale(30),
    paddingBottom: verticalScale(45),
    gap: spacingX._20,
    shadowColor: "white",
    shadowOffset: { width: 0, height: -10 },
    elevation: 10,
    shadowRadius: 25,
    shadowOpacity: 0.15,
  },
   buttonContainer:{
    width:"100%",
    paddingHorizontal: spacingX._25,
   },
     continueButton: {
  backgroundColor: colors.primary,
},

cancelButton: {
  backgroundColor: "transparent",
  borderWidth: 1.5,
  borderColor: colors.primary,
},

   
});

