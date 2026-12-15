import { Alert, Platform } from 'react-native';

export function showAlert(title: string, message: string, onOk?: () => void) {
    if (Platform.OS === 'web') {
        window.alert(`${title}\n\n${message}`);
        if (onOk) onOk();
    } else {
        Alert.alert(title, message, [{ text: 'OK', onPress: onOk }]);
    }
}

export function showConfirm(
    title: string,
    message: string,
    onConfirm: () => void,
    confirmText = 'Ya'
) {
    if (Platform.OS === 'web') {
        if (window.confirm(`${title}\n\n${message}`)) {
            onConfirm();
        }
    } else {
        Alert.alert(title, message, [
            { text: 'Batal', style: 'cancel' },
            { text: confirmText, style: 'destructive', onPress: onConfirm },
        ]);
    }
}

export function formatTanggalID(dateStr: string | null) {
    if (!dateStr) return '-';
    const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return `${String(d.getDate()).padStart(2, '0')} ${bulan[d.getMonth()]} ${d.getFullYear()}`;
}