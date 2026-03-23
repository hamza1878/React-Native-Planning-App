import React from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { colors, radius, spacingX, spacingY } from "@/constants/theme";
import { verticalScale } from "@/utils/styling";
import Typo from "@/components/Typo";

interface CustomAlertProps {
    visible: boolean;
    title: string;
    message: string;
    onClose: () => void;
}

const CustomAlert = ({ visible, title, message, onClose }: CustomAlertProps) => {
    return (
        <Modal
            transparent={true}
            visible={visible}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.modalContainer}>
                    <Typo size={20} fontWeight="700" color={colors.primary} style={styles.title}>
                        {title}
                    </Typo>
                    
                    <Typo size={16} color={colors.neutral900} style={styles.message}>
                        {message}
                    </Typo>
                    
                    <Pressable style={styles.button} onPress={onClose}>
                        <Typo size={18} fontWeight="600" color={colors.white}>
                            Ok
                        </Typo>
                    </Pressable>
                </View>
            </View>
        </Modal>
    );
};

export default CustomAlert;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: spacingX._20,
    },
    
    modalContainer: {
        backgroundColor: colors.white,
        borderRadius: radius._20,
        padding: spacingX._30,
        width: '100%',
        maxWidth: 400,
        alignItems: 'center',
        gap: spacingY._20,
    },
    
    title: {
        textAlign: 'center',
    },
    
    message: {
        textAlign: 'center',
    },
    
    button: {
        backgroundColor: colors.primary,
        paddingVertical: verticalScale(15),
        paddingHorizontal: spacingX._40,
        borderRadius: radius._30,
        width: '80%',
        alignItems: 'center',
        marginTop: spacingY._10,
    },
});