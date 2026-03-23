import Header from "@/components/Header";
import ScreenWrapper from "@/components/ScreenWrapper";
import Type from "@/components/Typo";
import { useAuth } from "@/constants/AuthContext";
import { colors, radius, spacingX, spacingY } from "@/constants/theme";
import { accountOptionType } from "@/types";
import { verticalScale, scale } from "@/utils/styling"; 
import { Image } from "expo-image";
import * as Icons from "phosphor-react-native";
import React from "react";
import { StyleSheet, View, TouchableOpacity, ScrollView, Alert } from "react-native";
import { getProfileImage } from "../services/imageService";
import { useRouter } from "expo-router";
import { BottomNavigation } from "@/components/BottomNavigationProps"; 
import { BottomNavigationC } from "./BottomNavigationPropsC";
// Importez vos fonctions d'authentification (si vous utilisez Firebase ou autre)
// import { signOut } from 'firebase/auth'; 
// const auth = getAuth(app); 

const Profile = () => {
  const { user, setUser } = useAuth();
  const router = useRouter();

  // ⚠️ SIMULATION DE LA LOGIQUE DE DÉCONNEXION (À REMPLACER PAR VOTRE VRAIE LOGIQUE)
  const handleLogout = async () => {
    try {
      // await signOut(auth); // Vraie fonction de déconnexion
      console.log("User logged out successfully.");
      // Simuler la déconnexion
      if (setUser) setUser(null); 
      router.replace("/"); // Rediriger vers l'écran de connexion/accueil
    } catch (error) {
      console.error("Logout error:", error);
      Alert.alert("Error", "Failed to log out. Please try again.");
    }
  };

  const showLogoutAlert = () => {
    Alert.alert("Confirm", "Are you sure you want to log out?", [
      {
        text: "Cancel",
        onPress: () => console.log('Logout cancelled'),
        style: 'cancel',
      },
      {
        text: "Logout",
        onPress: handleLogout,
        style: 'destructive',
      },
    ]);
  };
  
  // Fonction d'action pour les options qui ne routent pas (Settings, Privacy)
  const handleGenericAction = (title: string) => {
    Alert.alert("Action", `Tapping on ${title}`);
    // Ici, vous ajouteriez la logique spécifique pour Settings ou Privacy Policy (affichage d'un modal, etc.)
  };
  // ------------------------------------------------------------------------

  const accountOption: accountOptionType[] = [
    {
      title: "Edit Profile",
      routeName: "/modal/profileModal",
      bgColor: "#8366F1",
      icon: <Icons.User size={26} color={colors.white} weight={"fill"} />,
      action: () => router.push("/modals/profileModal") // ✅ Seule l'édition utilise router.push
    },
    {
      title: "Settings",
      routeName: "/modal/settings",
      bgColor: "#01A337",
      icon: <Icons.Gear size={26} color={colors.white} weight={"fill"} />,
      action: () => handleGenericAction("Settings") // ❌ Utilise une action spécifique
    },
    {
      title: "Privacy Policy",
      routeName: "/modal/privacy",
      bgColor: "#34495E",
      icon: <Icons.Lock size={26} color={colors.white} weight={"fill"} />,
      action: () => handleGenericAction("Privacy Policy") // ❌ Utilise une action spécifique
    },
    {
      title: "Logout",
      routeName: "/auth/logout",
      bgColor: "#E74C3C",
      icon: <Icons.SignOut size={26} color={colors.white} weight={"fill"} />,
      action: showLogoutAlert // ❌ Utilise l'alerte de déconnexion
    },
  ];

  return (
    <ScreenWrapper style={styles.container}>
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Header title="Profile" style={{ marginVertical: spacingY._10 }} />

        <View style={styles.userInfo}>
          {/* avatar */}
          <View>
            <Image
              source={require('../../assets/images/defaultAvatar.png')}
              style={styles.avatar}
              contentFit="cover"
              transition={100}
            />
          </View>

          {/* name & email */}
          <View style={styles.nameContainer}>
            
            <Type size={24} fontWeight={"500"} color={colors.neutral100}>
              {user?.nom}
            </Type>
              <Type size={18} color={colors.neutral400}>
              {user?.role}
            </Type>
      
          
          </View>
        </View>

        {/* account options */}
        <View style={styles.accountOption}>
          {accountOption.map((item, index) => {
            return (
              <View style={styles.listItem} key={index}>
                <TouchableOpacity
                  style={styles.flexRow}
                  // Utilise l'action spécifique définie dans le tableau
                  onPress={item.action} 
                >
                  <View
                    style={[
                      styles.listIcon,
                      {
                        backgroundColor: item.bgColor,
                      },
                    ]}
                  >
                    {item.icon}
                  </View>
                  <Type size={16} style={{ flex: 1 }} fontWeight={"500"}>
                    {item.title}
                  </Type>
                  <Icons.CaretRight size={24} color={colors.neutral300} />
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* BottomNavigation positionné absolument */}
      <View style={styles.bottomNavContainer}>
        <BottomNavigationC />
      </View>
    </ScreenWrapper>
  );
};

export default Profile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacingX._20,
    position: 'relative', 
  },
  scrollContent: {
    paddingBottom: 100, // Espace pour ne pas masquer le contenu sous la barre de navigation
  },
  userInfo: {
    marginTop: verticalScale(30),
    alignItems: "center",
    gap: spacingY._15,
  },
  avatar: {
    alignSelf: "center",
    backgroundColor: colors.neutral300,
    height: verticalScale(135),
    width: verticalScale(135),
    borderRadius: 200,
    overflow: "hidden",
    position: "relative",
  },
  nameContainer: {
    gap: verticalScale(4),
    alignItems: "center",
  },
  listIcon: {
    height: verticalScale(44),
    width: verticalScale(44),
    backgroundColor: colors.neutral500,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius._15,
    borderCurve: "continuous",
  },
  listItem: {
    marginBottom: verticalScale(17),
  },
  accountOption: {
    marginTop: spacingY._35,
  },
  flexRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingX._10,
  },
  bottomNavContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  }
});