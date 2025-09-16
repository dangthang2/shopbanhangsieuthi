// src/screens/CartScreen.tsx
import React, {useState} from 'react';
import {
  View,
  Text,
  FlatList,
  Button,
  Alert,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import {getProductById} from '../database';
import {SQLiteDatabase} from 'react-native-sqlite-storage';

type CartItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  imageUri?: string;
};

export default function CartScreen({navigation, route, db}: any) {
  const [cartItems, setCartItems] = useState<CartItem[]>(
    route.params?.cart || [],
  );

  const updateQuantity = (id: number, delta: number) => {
    setCartItems(prev =>
      prev
        .map(item =>
          item.id === id
            ? {...item, quantity: Math.max(1, item.quantity + delta)}
            : item,
        )
        .filter(item => item.quantity > 0),
    );
  };

  const removeItem = (id: number) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      Alert.alert('⚠️ Giỏ hàng trống', 'Vui lòng thêm sản phẩm trước.');
      return;
    }

    try {
      for (const item of cartItems) {
        const productInDB = await getProductById(db as SQLiteDatabase, item.id);

        if (!productInDB) {
          Alert.alert('❌ Lỗi', `Không tìm thấy sản phẩm ${item.name} trong hệ thống.`);
          return;
        }

        if (productInDB.quantity <= 0) {
          Alert.alert('❌ Hết hàng', `Sản phẩm ${item.name} đã hết.`);
          return;
        }

        if (item.quantity > productInDB.quantity) {
          Alert.alert(
            '⚠️ Không đủ số lượng',
            `Sản phẩm ${item.name} chỉ còn ${productInDB.quantity} cái.`,
          );
          return;
        }
      }

      navigation.navigate('Checkout', {cart: cartItems});
    } catch (error) {
      console.error('Lỗi khi kiểm tra tồn kho:', error);
      Alert.alert('❌ Lỗi', 'Không thể kiểm tra tồn kho.');
    }
  };

  return (
    <View style={{flex: 1, padding: 16}}>
      <Text style={styles.title}>🛒 Giỏ hàng</Text>
      <FlatList
        data={cartItems}
        keyExtractor={item => item.id.toString()}
        ListEmptyComponent={<Text>Chưa có sản phẩm nào trong giỏ hàng.</Text>}
        renderItem={({item}) => (
          <View style={styles.item}>
            {item.imageUri ? (
              <Image source={{uri: item.imageUri}} style={styles.image} />
            ) : (
              <View style={[styles.image, {backgroundColor: '#ccc'}]} />
            )}
            <View style={{flex: 1, marginLeft: 10}}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>💰 {item.price} VND</Text>
              <View style={styles.controls}>
                <TouchableOpacity onPress={() => updateQuantity(item.id, -1)}>
                  <Text style={styles.controlButton}>➖</Text>
                </TouchableOpacity>
                <Text style={styles.quantity}>{item.quantity}</Text>
                <TouchableOpacity onPress={() => updateQuantity(item.id, 1)}>
                  <Text style={styles.controlButton}>➕</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => removeItem(item.id)}>
                  <Text style={styles.delete}>🗑</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />
      {cartItems.length > 0 && (
        <View style={styles.checkout}>
          <Text style={styles.total}>Tổng: {total} VND</Text>
          <Button title="🛍 Mua hàng" onPress={handleCheckout} color="green" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  title: {fontSize: 24, fontWeight: 'bold', marginBottom: 12},
  item: {
    flexDirection: 'row',
    backgroundColor: '#eee',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  image: {width: 60, height: 60, borderRadius: 6},
  name: {fontSize: 18, fontWeight: 'bold'},
  price: {marginBottom: 6},
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  controlButton: {
    fontSize: 22,
    paddingHorizontal: 12,
  },
  quantity: {
    fontSize: 18,
  },
  delete: {
    fontSize: 18,
    marginLeft: 12,
    color: 'red',
  },
  checkout: {
    marginTop: 16,
    alignItems: 'center',
  },
  total: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
});
