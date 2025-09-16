// src/screens/FeedbackScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../App';
import { SQLiteDatabase } from 'react-native-sqlite-storage';

type Props = NativeStackScreenProps<RootStackParamList, 'FeedbackScreen'> & {
  db: SQLiteDatabase;
};

const FeedbackScreen: React.FC<Props> = ({ navigation, db }) => {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = async () => {
    try {
      // join để hiển thị tên sản phẩm
      const [results] = await db.executeSql(`
        SELECT c.id, c.productId, c.username, c.content, c.reply, c.createdAt, p.name as productName
        FROM comments c
        LEFT JOIN products p ON c.productId = p.id
        ORDER BY c.id DESC
      `);
      const arr: any[] = [];
      const rows = results.rows;
      for (let i = 0; i < rows.length; i++) arr.push(rows.item(i));
      setItems(arr);
    } catch (e) {
      console.error('Load feedbacks error', e);
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={i => i.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={{ fontWeight: '700' }}>{item.productName ?? `Product #${item.productId}`}</Text>
            <Text>👤 {item.username}</Text>
            <Text style={{ marginTop: 6 }}>{item.content}</Text>
            <Text style={{ fontSize: 12, color: '#666', marginTop: 6 }}>{item.createdAt}</Text>
            {item.reply ? (
              <Text style={{ color: 'green', marginTop: 6 }}>💬 Đã phản hồi: {item.reply}</Text>
            ) : (
              <Button title="Phản hồi" onPress={() => navigation.navigate('ReplyScreen', { commentId: item.id })} />
            )}
          </View>
        )}
        ListEmptyComponent={<Text>Chưa có bình luận</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },
  card: { padding: 12, marginBottom: 10, borderRadius: 8, backgroundColor: '#fff', elevation: 1, borderWidth: 1, borderColor: '#eee' },
});

export default FeedbackScreen;
