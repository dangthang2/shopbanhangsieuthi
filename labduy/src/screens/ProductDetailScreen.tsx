// src/screens/ProductDetailScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { getProductById, User, Product } from "../database";
import { RootStackParamList } from "../../App";
import { SQLiteDatabase } from "react-native-sqlite-storage";

type Props = NativeStackScreenProps<RootStackParamList, "ProductDetail"> & {
  db: SQLiteDatabase;
  user: User;
};

export default function ProductDetailScreen({
  route,
  navigation,
  db,
  user,
}: Props) {
  const { productId } = route.params;
  const [product, setProduct] = useState<Product | null>(null);

  // 🔹 Lấy sản phẩm từ DB
  const loadProduct = async () => {
    const data = await getProductById(db, productId);
    setProduct(data);
  };

  useEffect(() => {
    loadProduct();
  }, [productId, db]);

  // 🔹 Thêm vào giỏ hàng
  const addToCart = async () => {
    if (!product) return;

    if (product.quantity <= 0) {
      Alert.alert("❌ Hết hàng", "Sản phẩm này đã hết.");
      return;
    }

    try {
      const existing = await AsyncStorage.getItem("cart");
      let cart = existing ? JSON.parse(existing) : [];

      const item = {
        id: product.id,
        name: product.name,
        price: product.price,
        imageUri: product.imageUri,
        quantity: 1,
      };

      // kiểm tra nếu sp đã có trong giỏ thì +1
      const index = cart.findIndex((c: any) => c.id === item.id);
      if (index !== -1) {
        cart[index].quantity += 1;
      } else {
        cart.push(item);
      }

      await AsyncStorage.setItem("cart", JSON.stringify(cart));
      Alert.alert("✅ Thành công", "Đã thêm vào giỏ hàng");
    } catch (error) {
      console.error("Thêm vào giỏ hàng lỗi:", error);
      Alert.alert("❌ Lỗi", "Không thể thêm vào giỏ");
    }
  };

  // 🔹 Mua ngay → sang CheckoutScreen
  const handleBuyNow = () => {
    if (!product) return;

    if (product.quantity <= 0) {
      Alert.alert("❌ Hết hàng", "Sản phẩm này đã hết.");
      return;
    }

    navigation.navigate("Checkout", { cart: [product] });
  };

  if (!product) {
    return (
      <View style={styles.container}>
        <Text>Đang tải sản phẩm...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {product.imageUri ? (
        <Image source={{ uri: product.imageUri }} style={styles.image} />
      ) : (
        <View style={[styles.image, { backgroundColor: "#ccc" }]} />
      )}

      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.price}>💰 {product.price} VND</Text>
      <Text style={styles.description}>{product.description}</Text>

      {/* ✅ Hiển thị số lượng còn lại */}
      <Text style={{ marginBottom: 16, fontSize: 16 }}>
        📦 Còn lại: {product.quantity > 0 ? product.quantity : "Hết hàng"}
      </Text>

      {/* Nút Thêm vào giỏ */}
      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#3498db", marginBottom: 10 }]}
        onPress={addToCart}
        disabled={product.quantity <= 0}
      >
        <Text style={styles.buttonText}>🛒 Thêm vào giỏ</Text>
      </TouchableOpacity>

      {/* Nút Mua ngay */}
      <TouchableOpacity
        style={[
          styles.button,
          { backgroundColor: product.quantity > 0 ? "#f39c12" : "gray" },
        ]}
        onPress={handleBuyNow}
        disabled={product.quantity <= 0}
      >
        <Text style={styles.buttonText}>
          {product.quantity > 0 ? "⚡ Mua ngay" : "❌ Hết hàng"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  image: { width: "100%", height: 200, borderRadius: 10, marginBottom: 16 },
  name: { fontSize: 24, fontWeight: "bold", marginBottom: 8 },
  price: { fontSize: 18, color: "green", marginBottom: 8 },
  description: { marginBottom: 10 },
  button: {
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
});
