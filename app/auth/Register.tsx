import BackButton from "@/components/BackButton";
import Button from "@/components/Button";
import CustomAlert from "@/components/CustomAlert";
import Input from "@/components/Input";
import ScreenWrapper from "@/components/ScreenWrapper";
import Typo from "@/components/Typo";
import { colors, spacingX, spacingY } from "@/constants/theme";
import { useRouter } from "expo-router";
import * as Icons from "phosphor-react-native";
import React, { useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

// Your computer's IP address
const YOUR_COMPUTER_IP = "192.168.1.12";

const API_URL = `http://${YOUR_COMPUTER_IP}:3000`;

// Types
type AlertType = "info" | "success" | "error";

interface RegisterResponse {
  message: string;
  userId?: number;
  error?: string;
}

const Register = () => {
  const nameRef = useRef("");
  const emailRef = useRef("");
  const passwordRef = useRef("");
  const confirmPasswordRef = useRef("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<AlertType>("info");

  const router = useRouter();

  const showAlert = (message: string, type: AlertType = "info") => {
    setAlertMessage(message);
    setAlertType(type);
    setAlertVisible(true);
  };

  const handleSubmit = async () => {
    // Validation
    if (
      !nameRef.current ||
      !emailRef.current ||
      !passwordRef.current ||
      !confirmPasswordRef.current
    ) {
      showAlert("Please fill all the fields", "error");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailRef.current)) {
      showAlert("Please enter a valid email address", "error");
      return;
    }

    // Password validation
    if (passwordRef.current.length < 6) {
      showAlert("Password must be at least 6 characters long", "error");
      return;
    }

    if (passwordRef.current !== confirmPasswordRef.current) {
      showAlert("Passwords do not match", "error");
      return;
    }

    // API Call
    setIsLoading(true);

    try {
      console.log("Attempting to connect to:", API_URL); // Debug log

      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nom: nameRef.current,
          email: emailRef.current,
          password: passwordRef.current,
          role: "employe",
        }),
      });

      const data = await response.json();

      if (response.ok) {
        showAlert("Account created successfully! Please login.", "success");

        setTimeout(() => {
          router.push("/auth/Login");
        }, 2000);
      } else {
        if (data.error && data.error.includes("Duplicate entry")) {
          showAlert("This email is already registered", "error");
        } else {
          showAlert(
            data.error || "Registration failed. Please try again.",
            "error"
          );
        }
      }
    } catch (error) {
      console.error("Registration error:", error);
      showAlert(
        `Cannot connect to server at ${API_URL}. Please check:\n1. Server is running\n2. You're using the correct IP address\n3. Both devices are on the same network`,
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenWrapper>
      <KeyboardAwareScrollView
        enableOnAndroid
        extraScrollHeight={60}
        keyboardOpeningTime={0}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={styles.container}>
          <BackButton iconSize={28} />

          {/* Header Section */}
          <View style={styles.headerSection}>
            <Typo
              size={30}
              fontWeight={"800"}
              style={styles.centerText}
              color={colors.white}
            >
              Create Account
            </Typo>
            <Typo
              size={16}
              color={colors.textLighter}
              style={styles.centerText}
            >
              Create an account to access and manage all your project tasks.
            </Typo>
          </View>

          {/* Form Section */}
          <View style={styles.form}>
            <Input
              placeholder="Name"
              onChangeText={(value) => (nameRef.current = value)}
              icon={<Icons.User size={22} color={colors.neutral400} />}
              autoCapitalize="words"
              editable={!isLoading}
            />

            <Input
              placeholder="Email"
              onChangeText={(value) => (emailRef.current = value)}
              icon={<Icons.Envelope size={22} color={colors.neutral400} />}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!isLoading}
            />

            <View>
              <Input
                placeholder="Password"
                onChangeText={(value) => (passwordRef.current = value)}
                icon={<Icons.Lock size={22} color={colors.neutral400} />}
                secureTextEntry={!showPassword}
                editable={!isLoading}
              />
              <Pressable
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                {showPassword ? (
                  <Icons.Eye size={22} color={colors.neutral400} />
                ) : (
                  <Icons.EyeSlash size={22} color={colors.neutral400} />
                )}
              </Pressable>
            </View>

            <View>
              <Input
                placeholder="Confirm Password"
                onChangeText={(value) => (confirmPasswordRef.current = value)}
                icon={<Icons.Lock size={22} color={colors.neutral400} />}
                secureTextEntry={!showConfirmPassword}
                editable={!isLoading}
              />
              <Pressable
                style={styles.eyeIcon}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={isLoading}
              >
                {showConfirmPassword ? (
                  <Icons.Eye size={22} color={colors.neutral400} />
                ) : (
                  <Icons.EyeSlash size={22} color={colors.neutral400} />
                )}
              </Pressable>
            </View>

            <Button loading={isLoading} onPress={handleSubmit}>
              <Typo fontWeight={"700"} color={colors.white} size={21}>
                Sign up
              </Typo>
            </Button>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Typo size={15} color={colors.text}>
              Already have an account?
            </Typo>
            <Pressable onPress={() => router.push("/auth/Login")}>
              <Typo size={15} fontWeight={"700"} color={colors.primary}>
                Login
              </Typo>
            </Pressable>
          </View>
        </View>
      </KeyboardAwareScrollView>

      <CustomAlert
        visible={alertVisible}
        title={
          alertType === "success"
            ? "Success"
            : alertType === "error"
            ? "Error"
            : "Information"
        }
        message={alertMessage}
        onClose={() => setAlertVisible(false)}
      />
    </ScreenWrapper>
  );
};

export default Register;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacingX._20,
    paddingTop: spacingY._20,
  },

  headerSection: {
    marginTop: spacingY._60,
    marginBottom: spacingY._50,
    gap: spacingY._10,
  },

  centerText: {
    textAlign: "center",
  },

  form: {
    gap: spacingY._25,
    marginBottom: spacingY._30,
  },

  eyeIcon: {
    position: "absolute",
    right: spacingX._15,
    top: 0,
    bottom: 0,
    justifyContent: "center",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
});
