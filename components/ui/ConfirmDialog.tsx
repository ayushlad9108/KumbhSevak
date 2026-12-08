/**
 * Cross-platform confirm dialog — works on both web and native.
 * On web, Alert.alert is a no-op, so we use window.confirm instead.
 */

import { Platform, Alert } from 'react-native';

export function confirmAction(
  title: string,
  message: string,
  onConfirm: () => void,
  onCancel?: () => void
) {
  if (Platform.OS === 'web') {
    const result = window.confirm(`${title}\n\n${message}`);
    if (result) onConfirm();
    else onCancel?.();
  } else {
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel', onPress: onCancel },
      { text: 'Confirm', style: 'destructive', onPress: onConfirm },
    ]);
  }
}
