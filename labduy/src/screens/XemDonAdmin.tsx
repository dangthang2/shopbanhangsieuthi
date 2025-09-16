// src/screens/XemDonAdmin.tsx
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
import { SQLiteDatabase } from 'react-native-sqlite-storage';
import {
  getAllOrdersWithDetails,
  updateOrderStatus,
  OrderWithDetails,
} from '../database';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'XemDonAdmin'> & {
  db: SQLiteDatabase;
};

export default function XemDonAdmin({ db }: Props) {
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);

  const loadOrders = async () => {
    try {
      const data = await getAllOrdersWithDetails(db);
      setOrders(data);
    } catch (error) {
      console.error('❌ Lỗi tải đơn hàng:', error);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const changeStatus = async (id: number, status: string) => {
    try {
      await updateOrderStatus(db, id, status);
      Alert.alert('✅ Thành công', `Đơn hàng đã cập nhật: ${status}`);
      loadOrders();
    } catch (error) {
      console.error('❌ Lỗi update:', error);
      Alert.alert('❌ Lỗi', 'Không thể cập nhật trạng thái');
    }
  };

  const renderActions = (item: OrderWithDetails) => {
    if (item.status === 'Đã hủy') return null;

    if (item.status === 'Yêu cầu hủy') {
      return (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: '#e74c3c' }]}
            onPress={() => changeStatus(item.id, 'Đã hủy')}>
            <Text style={styles.btnText}>✅ Đồng ý hủy</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: '#3498db' }]}
            onPress={() => changeStatus(item.id, 'Đang giao')}>
            <Text style={styles.btnText}>❌ Không đồng ý</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: '#f39c12' }]}
          onPress={() => changeStatus(item.id, 'Đang giao')}>
          <Text style={styles.btnText}>🚚 Giao hàng</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, { backgroundColor: '#27ae60' }]}
          onPress={() => changeStatus(item.id, 'Hoàn tất')}>
          <Text style={styles.btnText}>✅ Hoàn tất</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📦 Quản lý đơn hàng</Text>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.orderItem}>
            {/* Ảnh sản phẩm */}
            {item.imageUri ? (
              <Image source={{ uri: item.imageUri }} style={styles.productImage} />
            ) : (
              <View style={[styles.productImage, { backgroundColor: '#ccc' }]} />
            )}

            <Text style={styles.orderText}>
              🛍 {item.productName ?? 'Không rõ'} - KH: {item.customerName}
            </Text>
            <Text>📞 {item.phone}</Text>
            <Text>📍 {item.address}</Text>
            <Text>👤 User: {item.username}</Text>
            <Text>📅 {new Date(item.createdAt).toLocaleString()}</Text>
            <Text>📌 Trạng thái: {item.status}</Text>
            <Text>🔢 Số lượng: {item.quantity ?? 1}</Text>

            {renderActions(item)}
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
  orderItem: {
    padding: 12,
    backgroundColor: '#f2f2f2',
    borderRadius: 10,
    marginBottom: 12,
  },
  orderText: { fontSize: 16, fontWeight: '500', marginBottom: 4 },
  actions: { flexDirection: 'row', marginTop: 8 },
  btn: {
    flex: 1,
    padding: 10,
    marginHorizontal: 4,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: 'bold' },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginBottom: 8,
  },
});
