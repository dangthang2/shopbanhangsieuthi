// src/screens/ProductManagementScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  Button,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
  ScrollView,
} from "react-native";
import { launchImageLibrary } from "react-native-image-picker";
import {
  getAllProducts,
  insertProduct,
  updateProduct,
  deleteProduct,
  Product,
  getAllCategories,
  insertCategory,
  deleteCategory,
  Category,
} from "../database";
import { SQLiteDatabase } from "react-native-sqlite-storage";

type Props = {
  db: SQLiteDatabase;
};

export default function ProductManagementScreen({ db }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState(""); // ✅ Thêm số lượng
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [imageUri, setImageUri] = useState<string>("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [newCategory, setNewCategory] = useState("");
  const [tapCounts, setTapCounts] = useState<{ [key: number]: number }>({});

  const loadData = async () => {
    try {
      const list = await getAllProducts(db);
      setProducts(list);
      const cats = await getAllCategories(db);
      setCategories(cats);
      if (cats.length > 0 && categoryId === null) setCategoryId(cats[0].id);
    } catch (err) {
      console.error("Load data error:", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setName("");
    setPrice("");
    setDescription("");
    setQuantity(""); // ✅ reset số lượng
    setImageUri("");
    setEditingId(null);
    if (categories.length > 0) setCategoryId(categories[0].id);
    else setCategoryId(null);
  };

  const handleSave = async () => {
    if (!name || !price || !categoryId || !quantity) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ thông tin sản phẩm");
      return;
    }
    try {
      if (editingId) {
        await updateProduct(
          db,
          editingId,
          name,
          parseFloat(price),
          description,
          imageUri,
          categoryId,
          parseInt(quantity, 10) // ✅ update số lượng
        );
        Alert.alert("✅", "Cập nhật sản phẩm thành công");
      } else {
        await insertProduct(
          db,
          name,
          parseFloat(price),
          description,
          imageUri,
          categoryId,
          parseInt(quantity, 10) // ✅ insert số lượng
        );
        Alert.alert("✅", "Thêm sản phẩm thành công");
      }
      resetForm();
      await loadData();
    } catch (err) {
      console.error(err);
      Alert.alert("❌ Lỗi", "Không thể lưu sản phẩm");
    }
  };

  const handleEdit = (item: Product) => {
    setEditingId(item.id);
    setName(item.name);
    setPrice(item.price.toString());
    setDescription(item.description);
    setCategoryId(item.categoryId);
    setImageUri(item.imageUri || "");
    setQuantity(item.quantity?.toString() || "0"); // ✅ load số lượng khi sửa
  };

  const handleDelete = (id: number) => {
    Alert.alert("Xác nhận", "Bạn có chắc muốn xóa sản phẩm?", [
      { text: "Hủy" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteProduct(db, id);
            await loadData();
          } catch (err) {
            console.error(err);
            Alert.alert("❌ Lỗi", "Không thể xóa sản phẩm");
          }
        },
      },
    ]);
  };

  const pickImage = async () => {
    try {
      const result: any = await launchImageLibrary({
        mediaType: "photo",
        selectionLimit: 1,
      });
      if (result?.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        if (uri) setImageUri(uri);
      }
    } catch (err) {
      console.error("pickImage error:", err);
      Alert.alert("Lỗi", "Không thể chọn ảnh");
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    try {
      await insertCategory(db, newCategory.trim());
      setNewCategory("");
      await loadData();
    } catch (err) {
      console.error(err);
      Alert.alert("❌ Lỗi", "Không thể thêm danh mục");
    }
  };

  const handleDeleteCategory = async (id: number) => {
    try {
      await deleteCategory(db, id);
      if (categoryId === id) setCategoryId(null);
      await loadData();
    } catch (err) {
      console.error(err);
      Alert.alert("❌ Lỗi", "Không thể xóa danh mục");
    }
  };

  const handleCategoryPress = (id: number) => {
    setTapCounts((prev) => {
      const newCount = (prev[id] || 0) + 1;

      if (newCount >= 3) {
        Alert.alert("Xác nhận", "Bạn có chắc muốn xoá danh mục này?", [
          { text: "Hủy", style: "cancel" },
          {
            text: "Xóa",
            style: "destructive",
            onPress: () => handleDeleteCategory(id),
          },
        ]);
        return { ...prev, [id]: 0 };
      }

      setTimeout(() => {
        setTapCounts((latest) => ({ ...latest, [id]: 0 }));
      }, 800);

      return { ...prev, [id]: newCount };
    });

    setCategoryId(id);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Quản lý sản phẩm</Text>

      {/* Form nhập */}
      <TextInput
        style={styles.input}
        placeholder="Tên sản phẩm"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Giá"
        keyboardType="numeric"
        value={price}
        onChangeText={setPrice}
      />
      <TextInput
        style={styles.input}
        placeholder="Số lượng"
        keyboardType="numeric"
        value={quantity}
        onChangeText={setQuantity}
      />
      <TextInput
        style={styles.input}
        placeholder="Mô tả"
        value={description}
        onChangeText={setDescription}
      />

      {/* chọn ảnh */}
      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.image} />
        ) : (
          <Text>Chọn ảnh sản phẩm</Text>
        )}
      </TouchableOpacity>

      {/* chọn danh mục */}
      <Text style={{ fontWeight: "bold", marginTop: 8 }}>Danh mục:</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginBottom: 8 }}
      >
        {categories.map((c) => (
          <TouchableOpacity
            key={c.id}
            style={[
              styles.categoryChip,
              categoryId === c.id && {
                backgroundColor: "#4caf50",
                borderColor: "#4caf50",
              },
            ]}
            onPress={() => handleCategoryPress(c.id)}
          >
            <Text style={{ color: categoryId === c.id ? "#fff" : "#000" }}>
              {c.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* thêm danh mục */}
      <View style={styles.row}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          placeholder="Thêm danh mục"
          value={newCategory}
          onChangeText={setNewCategory}
        />
        <Button title="➕" onPress={handleAddCategory} />
      </View>

      <View style={{ marginTop: 8, marginBottom: 12 }}>
        <Button
          title={editingId ? "Cập nhật" : "Thêm mới"}
          onPress={handleSave}
        />
      </View>

      {/* Danh sách sản phẩm */}
      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.item}>
            {item.imageUri ? (
              <Image source={{ uri: item.imageUri }} style={styles.thumb} />
            ) : null}
            <View style={{ flex: 1, marginLeft: item.imageUri ? 8 : 0 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text>💰 {item.price} đ</Text>
              <Text>📦 SL: {item.quantity}</Text>
              {item.description ? (
                <Text numberOfLines={2}>{item.description}</Text>
              ) : null}
              <Text style={{ color: "#666", marginTop: 4 }}>
                Danh mục:{" "}
                {categories.find((c) => c.id === item.categoryId)?.name ?? "---"}
              </Text>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <TouchableOpacity
                onPress={() => handleEdit(item)}
                style={{ padding: 8 }}
              >
                <Text style={styles.edit}>✏️</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDelete(item.id)}
                style={{ padding: 8 }}
              >
                <Text style={styles.delete}>🗑️</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: "#aaa",
    padding: 8,
    marginBottom: 8,
    borderRadius: 5,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderBottomWidth: 1,
    borderColor: "#eee",
    borderRadius: 6,
    backgroundColor: "#fff",
  },
  name: { fontWeight: "bold", fontSize: 16 },
  edit: { marginHorizontal: 8, color: "blue" },
  delete: { marginHorizontal: 8, color: "red" },
  imagePicker: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 5,
    height: 140,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%", borderRadius: 5 },
  thumb: { width: 70, height: 70, borderRadius: 6 },
  row: { flexDirection: "row", alignItems: "center" },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 20,
    marginHorizontal: 4,
    marginVertical: 6,
  },
});
