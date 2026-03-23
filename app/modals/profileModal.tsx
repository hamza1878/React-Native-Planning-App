import BackButton from "@/components/BackButton";
import Header from "@/components/Header";
import Input from "@/components/Input";
import ModalWrapper from "@/components/ModalWrapper";
import CustomAlert from "@/components/CustomAlert";
import { colors, spacingX, spacingY } from "@/constants/theme";
import { scale, verticalScale } from "@/utils/styling";
import React, { useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Image, ActivityIndicator } from "react-native";
import * as Icons from 'phosphor-react-native';
import { useAuth } from "@/constants/AuthContext";
import Button from "@/components/Button";
import Typo from "@/components/Typo";

// Your computer's IP address (same as login)
const YOUR_COMPUTER_IP = "192.168.1.12";
const API_URL = `http://${YOUR_COMPUTER_IP}:3000`;

type AlertType = "info" | "success" | "error";

const ProfileModal = () => {
  const { user, setUser } = useAuth();
  
  const nomRef = useRef(user?.nom || "");
  const emailRef = useRef(user?.email || "");
  const passwordRef = useRef("");
  const confirmPasswordRef = useRef("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<AlertType>("info");

  const showAlert = (message: string, type: AlertType = "info") => {
    setAlertMessage(message);
    setAlertType(type);
    setAlertVisible(true);
  };

  const handleUpdateProfile = async () => {
    // Validation
    if (!nomRef.current.trim()) {
      showAlert("Le nom est requis", "error");
      return;
    }
    
    if (!emailRef.current.trim()) {
      showAlert("L'email est requis", "error");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailRef.current)) {
      showAlert("Email invalide", "error");
      return;
    }

    // Password validation (only if user wants to change it)
    if (passwordRef.current && passwordRef.current !== confirmPasswordRef.current) {
      showAlert("Les mots de passe ne correspondent pas", "error");
      return;
    }

    if (passwordRef.current && passwordRef.current.length < 6) {
      showAlert("Le mot de passe doit contenir au moins 6 caractères", "error");
      return;
    }

    setIsLoading(true);

    try {
      const updateData: any = { 
        nom: nomRef.current, 
        email: emailRef.current 
      };
      
      // Only include password if user wants to change it
      if (passwordRef.current) {
        updateData.password = passwordRef.current;
      }

      const response = await fetch(`${API_URL}/api/auth/users/${user?.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      const data = await response.json();

      if (response.ok) {
        // Update user context with new data
        setUser({
          ...user!,
          nom: nomRef.current,
          email: emailRef.current,
        });
        
        showAlert("Profil mis à jour avec succès", "success");
        
        // Clear password fields
        passwordRef.current = "";
        confirmPasswordRef.current = "";
      } else {
        const errorMsg = data.error || "Une erreur s'est produite";
        showAlert(errorMsg, "error");
      }
    } catch (error) {
      console.error("Update error:", error);
      showAlert(
        `Impossible de se connecter au serveur à ${API_URL}. Vérifiez:\n1. Le serveur est en cours d'exécution\n2. Les deux appareils sont sur le même WiFi`,
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleImagePick = () => {
    // TODO: Implement image picker functionality
    showAlert("Fonctionnalité de sélection d'image à implémenter", "info");
  };

  return (
    <ModalWrapper>
      <View style={styles.container}>
        <Header 
          title="Update Profile"
          leftIcon={<BackButton />} 
          style={{ marginBottom: spacingY._10 }}
        />

        <ScrollView 
          contentContainerStyle={styles.form}
          showsVerticalScrollIndicator={false}
        >
          {/* Avatar Section */}
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              {user?.image ? (
                <Image 
                  source={{ uri: user.image }} 
                  style={styles.avatarImage}
                />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Icons.User size={verticalScale(60)} color={colors.neutral500} />
                </View>
              )}
            </View>
            <TouchableOpacity 
              style={styles.editIcon}
              onPress={handleImagePick}
              disabled={isLoading}
            >
              <Icons.Pencil
                size={verticalScale(20)}
                color={colors.neutral800}
              />
            </TouchableOpacity>
          </View>
          
          {/* Input Section */}
          <View style={styles.inputContainer}>
            <Input 
              placeholder="Nom"
              defaultValue={user?.nom}
              onChangeText={(value) => (nomRef.current = value)}
              icon={<Icons.User size={22} color={colors.neutral400} />}
              editable={!isLoading}
            />
            
            <Input 
              placeholder="Email"
              defaultValue={user?.email}
              onChangeText={(value) => (emailRef.current = value)}
              icon={<Icons.Envelope size={22} color={colors.neutral400} />}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!isLoading}
            />
            
            <View style={styles.passwordSection}>
              <Typo size={14} color={colors.neutral500} fontWeight="500">
                Changer le mot de passe (optionnel)
              </Typo>
              
              <Input 
                placeholder="Nouveau mot de passe"
                onChangeText={(value) => (passwordRef.current = value)}
                icon={<Icons.Lock size={22} color={colors.neutral400} />}
                secureTextEntry
                editable={!isLoading}
              />
              
              <Input 
                placeholder="Confirmer le mot de passe"
                onChangeText={(value) => (confirmPasswordRef.current = value)}
                icon={<Icons.Lock size={22} color={colors.neutral400} />}
                secureTextEntry
                editable={!isLoading}
              />
            </View>
          </View>
        </ScrollView>

        {/* Footer with Save Button */}
        <View style={styles.footer}>
          <Button 
            loading={isLoading}
            onPress={handleUpdateProfile}
          >
            <Typo fontWeight="700" color={colors.white} size={18}>
              Enregistrer les modifications
            </Typo>
          </Button>
        </View>
      </View>

      <CustomAlert
        visible={alertVisible}
        title={alertType === "success" ? "Succès" : alertType === "error" ? "Erreur" : "Information"}
        message={alertMessage}
        onClose={() => setAlertVisible(false)}
      />
    </ModalWrapper>
  );
};

export default ProfileModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: spacingY._20,
  },
  form: {
    gap: spacingY._30,
    marginTop: spacingY._15,
    paddingBottom: spacingY._20,
  },
  avatarContainer: {
    position: "relative",
    alignSelf: "center",
  },
  avatar: {
    alignSelf: "center",
    backgroundColor: colors.neutral300,
    height: verticalScale(135),
    width: verticalScale(135),
    borderRadius: 200,
    borderWidth: 1,
    borderColor: colors.neutral500,
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarPlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  editIcon: {
    position: "absolute", 
    bottom: spacingY._7,
    right: spacingY._7,
    borderRadius: 100,
    backgroundColor: colors.neutral100,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
    padding: spacingY._7,
  },
  inputContainer: {
    gap: spacingY._15,
  },
  passwordSection: {
    gap: spacingY._10,
    marginTop: spacingY._10,
  },
  footer: {
    paddingHorizontal: spacingX._20,
    paddingTop: spacingY._15,
    paddingBottom: spacingY._20,
    borderTopColor: colors.neutral700,
    borderTopWidth: 1,
  },
});