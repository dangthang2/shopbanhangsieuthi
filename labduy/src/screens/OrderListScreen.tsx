// src/screens/OrderListScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SQLiteDatabase } from 'react-native-sqlite-storage';
import {
  User,
  OrderWithDetails,
  getOrdersWithDetailsByUser,
  cancelOrderAndRestoreProduct,
} from '../database';
import { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderList'> & {
  db: SQLiteDatabase;
  user: User;
};

export default function OrderListScreen({ db, user }: Props) {
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);

  const loadOrders = async () => {
    try {
      const data = await getOrdersWithDetailsByUser(db, user.id);
      setOrders(data);
    } catch (error) {
      console.error('❌ Lỗi tải đơn hàng:', error);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [db, user]);

  const cancelOrder = async (id: number, status: string) => {
    if (status !== 'Chờ xử lý') {
      Alert.alert('⚠️ Không thể hủy', 'Đơn hàng đã được xử lý, không thể hủy.');
      return;
    }

    Alert.alert('❓ Xác nhận', 'Bạn có chắc muốn hủy đơn hàng này?', [
      { text: '❌ Không', style: 'cancel' },
      {
        text: '✅ Có',
        onPress: async () => {
          try {
            await cancelOrderAndRestoreProduct(db, id);
            Alert.alert(
              '✅ Thành công',
              'Đơn hàng đã bị hủy và số lượng sản phẩm đã được trả lại kho'
            );
            loadOrders();
          } catch (error) {
            console.error('Lỗi hủy đơn:', error);
            Alert.alert('❌ Lỗi', 'Không thể hủy đơn hàng');
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📦 Đơn hàng của {user.username}</Text>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.item}>
            {/* Ảnh sản phẩm */}
            {item.imageUri ? (
              <Image source={{ uri: item.imageUri }} style={styles.productImage} />
            ) : (
              <View style={[styles.productImage, { backgroundColor: '#ccc' }]} />
            )}

            <Text style={styles.productName}>
              Sản phẩm: {item.productName ?? 'Không rõ'}
            </Text>
            <Text>Giá: {item.price ?? 'Chưa có'} VND</Text>
            <Text>Số lượng: {item.quantity ?? 1}</Text>
            <Text>Địa chỉ: {item.address}</Text>
            <Text>SĐT: {item.phone}</Text>
            <Text>Ngày: {new Date(item.createdAt).toLocaleString()}</Text>
            <Text style={styles.status}>
              📌 Trạng thái: {item.status ?? 'Chờ xử lý'}
            </Text>

            {item.status === 'Chờ xử lý' && (
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => cancelOrder(item.id, item.status!)}
              >
                <Text style={styles.cancelText}>❌ Hủy đơn</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        ListEmptyComponent={<Text>Chưa có đơn hàng nào.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  item: {
    padding: 12,
    borderBottomWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    marginBottom: 12,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginBottom: 8,
  },
  productName: { fontWeight: 'bold', fontSize: 16 },
  status: { marginTop: 4, fontWeight: '600' },
  cancelBtn: {
    marginTop: 8,
    backgroundColor: '#e74c3c',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  cancelText: { color: '#fff', fontWeight: 'bold' },
});
