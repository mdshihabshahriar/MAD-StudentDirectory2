import { CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useRef } from "react";
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { useStudents } from "../context/students-context";

const STUDENT_ID_PATTERN = /^\d{2}-\d{5}-\d$/;

export default function ScanStudentIdScreen() {
    const [permission, requestPermission] = useCameraPermissions();
    const hasScanned = useRef(false);
    const { setScannedStudentId } = useStudents();

    const handleBarcodeScanned = ({ data }: { data: string }) => {
        if (hasScanned.current) return;
        hasScanned.current = true;

        if (!STUDENT_ID_PATTERN.test(data.trim())) {
            hasScanned.current = false;
            return;
        }

        setScannedStudentId(data.trim());
        router.back();
    };

    if (!permission) {
        return <View style={styles.center}><ActivityIndicator /></View>;
    }

    if (!permission.granted) {
        return (
            <View style={styles.center}>
                <Text style={styles.message}>Camera permission is required to scan the Student ID QR code.</Text>
                {permission.canAskAgain ? (
                    <Pressable style={styles.button} onPress={requestPermission}><Text style={styles.buttonText}>Allow Camera</Text></Pressable>
                ) : (
                    <Pressable style={styles.button} onPress={() => Linking.openSettings()}><Text style={styles.buttonText}>Open Settings</Text></Pressable>
                )}
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Scan Student ID</Text>
            <Text style={styles.message}>Place the QR code inside the camera frame.</Text>
            <CameraView
                style={styles.camera}
                barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                onBarcodeScanned={handleBarcodeScanned}
            />
            <Pressable style={styles.cancelButton} onPress={() => router.back()}><Text style={styles.cancelText}>Cancel</Text></Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" },
    center: { flex: 1, padding: 24, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF" },
    title: { fontSize: 22, fontWeight: "800", color: "#0D1F4E", marginBottom: 8 },
    message: { fontSize: 14, color: "#64748B", textAlign: "center", marginBottom: 20 },
    camera: { width: "100%", height: 360, borderRadius: 14, overflow: "hidden" },
    button: { backgroundColor: "#0D9488", paddingHorizontal: 18, paddingVertical: 12, borderRadius: 10 },
    buttonText: { color: "#FFFFFF", fontWeight: "700" },
    cancelButton: { marginTop: 20, padding: 12 },
    cancelText: { color: "#0D1F4E", fontWeight: "700" },
});
