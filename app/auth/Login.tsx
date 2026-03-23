import React, { useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import ScreenWrapper from "@/components/ScreenWrapper";
import CustomAlert from "@/components/CustomAlert";
import { colors, spacingX, spacingY } from "@/constants/theme";
import BackButton from "@/components/BackButton";
import Typo from "@/components/Typo";
import * as Icons from 'phosphor-react-native';
import Input from "@/components/Input";
import Button from "@/components/Button";
import { useRouter } from "expo-router";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useAuth } from "@/constants/AuthContext";

// Your computer's IP address
const YOUR_COMPUTER_IP = "192.168.1.12";
const API_URL = `http://${YOUR_COMPUTER_IP}:3000`;

type AlertType = "info" | "success" | "error";

interface LoginResponse {
    message: string;
    user?: {
        image: string;
        id: number;
        nom: string;
        role: string;
    };
    error?: string;
}

const Login = () => {
    const emailRef = useRef("");
    const passwordRef = useRef("");
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [alertType, setAlertType] = useState<AlertType>("info");

    const router = useRouter();
    const { setUser } = useAuth(); // ✅ must be inside the component

    const showAlert = (message: string, type: AlertType = "info") => {
        setAlertMessage(message);
        setAlertType(type);
        setAlertVisible(true);
    };

    const handleSubmit = async () => {
        if (!emailRef.current || !passwordRef.current) {
            showAlert("Please fill all the fields", "error");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailRef.current)) {
            showAlert("Please enter a valid email address", "error");
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: emailRef.current,
                    password: passwordRef.current,
                }),
            });

            const data: LoginResponse = await response.json();

            if (response.ok && data.user) {
                // ✅ Save user in context
                setUser({
                    id: data.user.id,
                    nom: data.user.nom,
                    email: emailRef.current, // if API doesn't return email
                    role: data.user.role,
                    image:data.user.image,
                });

                showAlert(`Welcome back, ${data.user.nom}!`, "success");

                // ✅ Route based on role
                setTimeout(() => {
                    if (data.user?.role === "chef") {
                        router.push("/tabs_Chef/indexC");
                    } else {
                        router.push("/tabs_Employee");
                    }
                }, 1500);
            } else {
                const errorMsg = data.error || "Login failed. Please try again.";
                showAlert(errorMsg, "error");
            }
        } catch (error) {
            console.error("Login error:", error);
            showAlert(
                `Cannot connect to server at ${API_URL}. Please check:\n1. Server is running\n2. Both devices are on the same WiFi`,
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

                    <View style={styles.headerSection}>
                        <Typo size={30} fontWeight="800" style={styles.centerText}>
                            Login here
                        </Typo>
                        <Typo size={16} color={colors.textLighter} style={styles.centerText}>
                            Welcome back you've been missed!
                        </Typo>
                    </View>

                    <View style={styles.form}>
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

                        <Button loading={isLoading} onPress={handleSubmit}>
                            <Typo fontWeight="700" color={colors.white} size={21}>
                                Sign in
                            </Typo>
                        </Button>
                    </View>
                </View>
            </KeyboardAwareScrollView>

            <CustomAlert
                visible={alertVisible}
                title={alertType === "success" ? "Success" : alertType === "error" ? "Error" : "Information"}
                message={alertMessage}
                onClose={() => setAlertVisible(false)}
            />
        </ScreenWrapper>
    );
};

export default Login;

const styles = StyleSheet.create({
    container: { flex: 1, paddingHorizontal: spacingX._20, paddingTop: spacingY._20 },
    headerSection: { marginTop: spacingY._60, marginBottom: spacingY._50, gap: spacingY._10 },
    centerText: { textAlign: "center" },
    form: { gap: spacingY._25, marginBottom: spacingY._30 },
    eyeIcon: { position: "absolute", right: spacingX._15, top: 0, bottom: 0, justifyContent: "center" },
});