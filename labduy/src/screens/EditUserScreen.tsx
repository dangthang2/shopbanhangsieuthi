import React, {useState} from 'react';
import {View, Text, TextInput, Button, Alert, StyleSheet} from 'react-native';
import {updateUser} from '../database';

export default function EditUserScreen({route, navigation}: any) {
  const {user, db} = route.params;

  const [username, setUsername] = useState(user.username);
  const [password, setPassword] = useState(user.password);
  const [role, setRole] = useState(user.role);

  const handleSave = async () => {
    if (!username || !password || !role) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    if (role !== 'admin' && role !== 'user') {
      Alert.alert('Lỗi', 'Vai trò phải là "admin" hoặc "user"');
      return;
    }

    try {
      // ✅ Sửa lỗi truyền tham số: không dùng object, truyền rời rạc
      await updateUser(db, user.id, username, password, role);
      Alert.alert('Thành công', 'Đã cập nhật người dùng');
      navigation.goBack();
    } catch (error) {
      console.error('Cập nhật lỗi:', error);
      Alert.alert('Lỗi', 'Không thể cập nhật người dùng');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chỉnh sửa người dùng</Text>

      <Text>Tên đăng nhập:</Text>
      <TextInput
        style={styles.input}
        value={username}
        onChangeText={setUsername}
      />

      <Text>Mật khẩu:</Text>
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Text>Vai trò (admin / user):</Text>
      <TextInput
        style={styles.input}
        value={role}
        onChangeText={setRole}
        autoCapitalize="none"
      />

      <Button title="Lưu" onPress={handleSave} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    flex: 1,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 8,
    marginBottom: 12,
  },
});
