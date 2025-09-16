import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  FlatList,
  Image
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { addOrder, reduceProductQuantityByOrder, getProductQuantity, User } from '../database';
import { RootStackParamList } from '../../App';
import { SQLiteDatabase } from 'react-native-sqlite-storage';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'> & { db: SQLiteDatabase; user: User };

export default function CheckoutScreen({ route, navigation, db, user }: Props) {
  const { cart } = route.params;
  const [customerName, setCustomerName] = useState(user.username || '');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [cartItems, setCartItems] = useState(cart);

  const updateQuantity = (id: number, delta: number) => {
    setCartItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
      )
    );
  };

  const handlePlaceOrder = async () => {
    if (!customerName || !address || !phone) {
      Alert.alert('⚠️ Lỗi', 'Vui lòng nhập đầy đủ thông tin');
      return;
    }

    try {
      // kiểm tra tồn kho
      for (const product of cartItems) {
        const available = await getProductQuantity(db, product.id);
        if (available < product.quantity) {
          Alert.alert('❌ Hết hàng', `${product.name} chỉ còn ${available} cái`);
          return;
        }
      }

      // tạo đơn và giảm tồn kho
      for (const product of cartItems) {
        await addOrder(db, {
          customerName,
          address,
          phone,
          productId: product.id,
          userId: user.id,
          quantity: product.quantity, // ✅ giờ hợp lệ
          status: 'Chờ xử lý'
        });

        await reduceProductQuantityByOrder(db, product.id, product.quantity);
      }

      Alert.alert('✅ Thành công', 'Đơn hàng đã được lưu');
      navigation.goBack();
    } catch (error) {
      console.error(error);
      Alert.alert('❌ Thất bại', 'Không thể lưu đơn hàng');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🛒 Đặt hàng</Text>
      <FlatList
        data={cartItems}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.productItem}>
            {item.imageUri ? <Image source={{ uri: item.imageUri }} style={styles.image} /> : <View style={[styles.image, { backgroundColor: '#ccc' }]} />}
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.productName}>{item.name}</Text>
              <Text>{item.price} VND</Text>
            </View>
            <View style={styles.qtyContainer}>
              <TouchableOpacity style={styles.qtyButton} onPress={() => updateQuantity(item.id, -1)}>
                <Text style={styles.qtyText}>➖</Text>
              </TouchableOpacity>
              <Text style={styles.qtyNumber}>{item.quantity}</Text>
              <TouchableOpacity style={styles.qtyButton} onPress={() => updateQuantity(item.id, 1)}>
                <Text style={styles.qtyText}>➕</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
      <TextInput style={styles.input} placeholder="Tên người mua" value={customerName} onChangeText={setCustomerName} />
      <TextInput style={styles.input} placeholder="Địa chỉ" value={address} onChangeText={setAddress} />
      <TextInput style={styles.input} placeholder="Số điện thoại" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />

      <TouchableOpacity style={styles.button} onPress={handlePlaceOrder}>
        <Text style={styles.buttonText}>✅ Xác nhận đặt hàng</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  productItem: { flexDirection: 'row', alignItems: 'center', padding: 8, borderBottomWidth: 1, borderColor: '#ddd' },
  productName: { fontSize: 16, fontWeight: 'bold' },
  image: { width: 60, height: 60, borderRadius: 8 },
  qtyContainer: { flexDirection: 'row', alignItems: 'center' },
  qtyButton: { backgroundColor: '#3498db', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  qtyText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  qtyNumber: { marginHorizontal: 8, fontSize: 16, fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 12 },
  button: { backgroundColor: '#27ae60', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 12 },
  buttonText: { color: '#fff', fontWeight: 'bold' }
});
