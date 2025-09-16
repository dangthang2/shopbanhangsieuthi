// src/screens/CommentScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../App';
import { SQLiteDatabase } from 'react-native-sqlite-storage';
import { addComment, getCommentsByProduct } from '../database';

type Props = NativeStackScreenProps<RootStackParamList, 'CommentScreen'> & {
  db: SQLiteDatabase;
  user: { id: number; username: string; role: string };
};

const CommentScreen: React.FC<Props> = ({ route, db, user }) => {
  const { productId } = route.params;
  const [text, setText] = useState('');
  const [comments, setComments] = useState<any[]>([]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = async () => {
    try {
      const rows = await getCommentsByProduct(db, productId);
      setComments(rows);
    } catch (e) {
      console.error('Load comments error', e);
    }
  };

  const handleSend = async () => {
    if (!text.trim()) return;
    try {
      await addComment(db, productId, user.username, text.trim());
      setText('');
      load();
      Alert.alert('✅', 'Gửi bình luận thành công');
    } catch (e) {
      console.error('Add comment error', e);
      Alert.alert('❌', 'Gửi thất bại');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bình luận / Hỏi đáp</Text>

      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Nhập câu hỏi hoặc bình luận..."
        style={styles.input}
      />
      <TouchableOpacity style={styles.btn} onPress={handleSend}>
        <Text style={styles.btnText}>Gửi</Text>
      </TouchableOpacity>

      <FlatList
        data={comments}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.user}>{item.username}:</Text>
            <Text style={styles.content}>{item.content}</Text>
            {item.reply ? <Text style={styles.reply}>💬 Admin: {item.reply}</Text> : null}
            <Text style={styles.time}>{item.createdAt}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20 }}>Chưa có bình luận</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 8, marginBottom: 8 },
  btn: { backgroundColor: '#2ecc71', padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 12 },
  btnText: { color: '#fff', fontWeight: 'bold' },
  card: { backgroundColor: '#f6f6f6', padding: 10, borderRadius: 8, marginBottom: 10 },
  user: { fontWeight: '700' },
  content: { marginTop: 4 },
  reply: { marginTop: 6, color: '#2980b9' },
  time: { marginTop: 6, fontSize: 12, color: '#666' },
});

export default CommentScreen;
