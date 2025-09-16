// src/screens/ReplyScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../App';
import { SQLiteDatabase } from 'react-native-sqlite-storage';
import { replyComment } from '../database';

type Props = NativeStackScreenProps<RootStackParamList, 'ReplyScreen'> & {
  db: SQLiteDatabase;
};

const ReplyScreen: React.FC<Props> = ({ route, navigation, db }) => {
  const { commentId } = route.params;
  const [reply, setReply] = useState('');

  const handleSend = async () => {
    if (!reply.trim()) {
      Alert.alert('Lỗi', 'Nhập phản hồi trước khi gửi');
      return;
    }
    try {
      await replyComment(db, commentId, reply.trim());
      Alert.alert('Thành công', 'Đã lưu phản hồi');
      navigation.goBack();
    } catch (e) {
      console.error('Reply error', e);
      Alert.alert('Lỗi', 'Không thể gửi phản hồi');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Nhập phản hồi cho bình luận #{commentId}</Text>
      <TextInput value={reply} onChangeText={setReply} style={styles.input} placeholder="Nhập phản hồi..." multiline />
      <Button title="Gửi phản hồi" onPress={handleSend} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  label: { fontWeight: '700', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 8, marginBottom: 12, minHeight: 80 },
});

export default ReplyScreen;
