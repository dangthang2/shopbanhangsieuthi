// src/screens/ShopScreen.tsx
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  Button,
  FlatList,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  getAllProducts,
  getAllCategories,
  User,
  Product,
  Category,
} from '../database';

type CartItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  imageUri?: string;
};

export type RootStackParamList = {
  ShopScreen: undefined;
  AdminScreen: undefined;
  ProductDetail: { productId: number };
  CartScreen: { cart: CartItem[] };
  OrderList: undefined;
  CommentScreen: { productId: number; username: string };
  ProductManagementScreen?: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'ShopScreen'> & {
  db: any; // SQLiteDatabase
  user: User;
  setLoggedInUser: React.Dispatch<React.SetStateAction<User | null>>;
};

export default function ShopScreen({ navigation, db, user, setLoggedInUser }: Props) {
  const [showSidebar, setShowSidebar] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  // Load products + categories
  const loadData = useCallback(async () => {
    if (!db) return;
    try {
      const items = await getAllProducts(db);
      setProducts(items);
    } catch (error) {
      console.error('❌ Lỗi khi tải sản phẩm:', error);
      setProducts([]);
    }
    try {
      const cats = await getAllCategories(db);
      setCategories(cats);
    } catch (err) {
      console.error('❌ Lỗi khi tải danh mục:', err);
      setCategories([]);
    }
  }, [db]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Thêm vào giỏ
  const addToCart = (product: Product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        return [
          ...prev,
          {
            id: product.id,
            name: product.name,
            price: product.price,
            imageUri: product.imageUri,
            quantity: 1,
          },
        ];
      }
    });
  };

  // Cập nhật số lượng (tăng/giảm)
  const updateQuantity = (productId: number, delta: number) => {
    setCartItems(prev =>
      prev
        .map(item =>
          item.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter(item => item.quantity > 0) // xóa nếu về 0
    );
  };

  // Filter sản phẩm theo tìm kiếm + danh mục
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategoryId == null ? true : p.categoryId === selectedCategoryId;
    return matchesSearch && matchesCategory;
  });

  const toggleCategory = (id: number | null) => {
    if (selectedCategoryId === id) setSelectedCategoryId(null);
    else setSelectedCategoryId(id);
  };

  const renderCategoryChip = (cat: Category | null) => {
    const isAll = cat === null;
    const id = isAll ? null : cat!.id;
    const label = isAll ? 'Tất cả' : cat!.name;
    const selected = selectedCategoryId === id;
    return (
      <TouchableOpacity
        key={isAll ? 'all' : `cat-${id}`}
        style={[styles.categoryChip, selected && styles.categoryChipSelected]}
        onPress={() => toggleCategory(id)}
      >
        <Text style={[styles.categoryText, selected && styles.categoryTextSelected]}>{label}</Text>
      </TouchableOpacity>
    );
  };

 // ... giữ nguyên import và phần trên

// Render từng sản phẩm
const renderItem = ({ item }: { item: Product }) => {
  const isOutOfStock = item.quantity <= 0;

  return (
    <View style={styles.card}>
      {item.imageUri ? (
        <Image source={{ uri: item.imageUri }} style={styles.image} />
      ) : (
        <View style={[styles.image, { backgroundColor: '#ccc' }]} />
      )}
      <View style={styles.cardContent}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.price}>💰 {item.price} VND</Text>
        <Text numberOfLines={2} style={styles.description}>
          {item.description}
        </Text>

        {/* Hiển thị số lượng tồn */}
        <Text
          style={{
            marginTop: 4,
            fontWeight: 'bold',
            color: isOutOfStock ? 'red' : 'green',
          }}
        >
          {isOutOfStock ? 'Hết hàng' : `Còn lại: ${item.quantity}`}
        </Text>

        {/* Nút giỏ hàng */}
        <View style={{ flexDirection: 'row', marginTop: 8 }}>
          {isOutOfStock ? (
            <Text style={{ color: 'red', fontStyle: 'italic' }}>
              Không thể thêm vào giỏ
            </Text>
          ) : (
            <Button
              title="🛒 Thêm vào giỏ"
              onPress={() => addToCart(item)}
              color="#27ae60"
            />
          )}
        </View>

        {/* Nút chi tiết */}
        <Button
  title="Chi tiết"
  onPress={() =>
    navigation.navigate('ProductDetail', { productId: item.id })
  }
/>

        {/* Nút bình luận */}
        <TouchableOpacity
          style={{ marginTop: 8 }}
          onPress={() =>
            navigation.navigate('CommentScreen', {
              productId: item.id,
              username: user.username,
            })
          }
        >
          <Text style={{ color: 'blue' }}>💬 Bình luận / Hỏi đáp</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};



  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Button
          title={showSidebar ? '❌' : '☰'}
          onPress={() => setShowSidebar(!showSidebar)}
          color="#8DD8FF"
        />
        <Text style={styles.title}>
          {user ? ` ${user.username} ` : 'Chào mừng!'}
        </Text>

        {/* Nút giỏ hàng */}
        <TouchableOpacity
          onPress={() => navigation.navigate('CartScreen', { cart: cartItems })}
          style={styles.cartButton}
        >
          <Text style={styles.cartText}>
            🛒 {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Sidebar */}
      {showSidebar && (
        <View style={styles.sidebar}>
          <TextInput
            style={styles.searchInput}
            placeholder="🔎 Tìm sản phẩm..."
            value={search}
            onChangeText={setSearch}
          />
          <TouchableOpacity onPress={() => setShowSidebar(false)}>
            <Text style={styles.sidebarItem}>🏠 Trang chủ</Text>
          </TouchableOpacity>
          <TouchableOpacity>
            <Text style={styles.sidebarItem}>🛍️ Sản phẩm</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setShowSidebar(false);
              navigation.navigate('OrderList');
            }}
          >
            <Text style={styles.sidebarItem}>📦 Đơn hàng của tôi</Text>
          </TouchableOpacity>
          {user?.role === 'admin' && (
            <TouchableOpacity onPress={() => navigation.navigate('AdminScreen')}>
              <Text style={styles.sidebarItem}>🛠️ Quản trị</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={() => setLoggedInUser(null)}
          >
            <Text style={[styles.sidebarItem, { color: 'red' }]}>🚪 Đăng xuất</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Nội dung */}
      <ScrollView style={{ paddingHorizontal: 12 }}>
        <Image
          source={require('../../assets/images/1.jpg')}
          style={styles.images}
        />
        <Text style={styles.titles}>Cửa Hàng Siêu Thị</Text>

        {/* Search bar */}
        <TextInput
          style={[styles.searchInput, { marginBottom: 12 }]}
          placeholder="🔎 Tìm theo tên sản phẩm..."
          value={search}
          onChangeText={setSearch}
        />

        {/* Categories */}
        <View style={{ marginBottom: 12 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {renderCategoryChip(null)}
            {categories.map(cat => renderCategoryChip(cat))}
          </ScrollView>
        </View>

        {/* Products */}
        <FlatList
          data={filteredProducts}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Không tìm thấy sản phẩm phù hợp.
            </Text>
          }
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  header: {
    flexDirection: 'row-reverse',
    padding: 12,
    backgroundColor: '#3498db',
    alignItems: 'center',
    elevation: 4,
  },
  title: { marginLeft: 12, fontSize: 20, fontWeight: 'bold', color: '#fff' },
  cartButton: { marginLeft: 12 },
  cartText: { color: '#fff', fontSize: 18 },
  sidebar: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderBottomWidth: 1,
    borderColor: '#dcdde1',
    elevation: 2,
  },
  sidebarItem: {
    paddingVertical: 12,
    fontSize: 16,
    borderBottomWidth: 1,
    borderColor: '#ecf0f1',
    color: '#2d3436',
  },
  searchInput: {
    backgroundColor: '#f1f2f6',
    marginBottom: 12,
    padding: 10,
    borderRadius: 8,
    fontSize: 15,
    borderColor: '#dcdde1',
    borderWidth: 1,
  },
  logoutButton: { marginTop: 24 },
  card: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#ffffff',
    marginVertical: 6,
    borderRadius: 12,
    elevation: 3,
    alignItems: 'center',
  },
  cardContent: { marginLeft: 12, flex: 1 },
  image: { width: 70, height: 70, borderRadius: 10, backgroundColor: '#dfe6e9' },
  name: { fontWeight: '600', fontSize: 17, color: '#2d3436' },
  price: { color: '#e67e22', marginVertical: 6, fontSize: 15, fontWeight: '500' },
  description: { color: '#636e72', fontSize: 14 },
  emptyText: {
    textAlign: 'center',
    marginTop: 30,
    fontStyle: 'italic',
    color: '#636e72',
    fontSize: 16,
  },
  images: { width: '100%', height: 150, resizeMode: 'cover', borderRadius: 8 },
  titles: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginVertical: 12, color: '#2d3436' },

  /* Category chips */
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    marginRight: 8,
  },
  categoryChipSelected: {
    backgroundColor: '#3498db',
    borderColor: '#3498db',
  },
  categoryText: {
    color: '#333',
    fontSize: 14,
  },
  categoryTextSelected: {
    color: '#fff',
  },

  /* Quantity buttons */
  qtyButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 10,
    paddingVertical: 4, 
    borderRadius: 8,
  },
  qtyText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
