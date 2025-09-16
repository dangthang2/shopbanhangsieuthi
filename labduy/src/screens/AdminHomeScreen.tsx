// src/screens/AdminHomeScreen.tsx
import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SQLiteDatabase } from 'react-native-sqlite-storage';
import type { RootStackParamList } from '../../App';
import type { User } from '../database';

interface AdminScreenProps extends NativeStackScreenProps<RootStackParamList, 'AdminScreen'> {
  db: SQLiteDatabase;
  user: User;
  setLoggedInUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const AdminHomeScreen: React.FC<AdminScreenProps> = ({ navigation, user, setLoggedInUser }) => {
  const handleLogout = () => {
    setLoggedInUser(null);
    navigation.replace('LoginScreen');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>👑 Chào Admin: {user.username}</Text>

      <View style={styles.menu}>
  <Button
    title="📦 Quản lý sản phẩm"
    onPress={() => navigation.navigate('ProductManagementScreen')}
  />
</View>

      <View style={styles.menu}>
        <Button title="👤 Quản lý người dùng" onPress={() => navigation.navigate('UserManagementScreen')} />
      </View>

      <View style={styles.menu}>
        <Button title="🛒 Quản lý đơn hàng" onPress={() => navigation.navigate('XemDonAdmin')} />
      </View>

      <View style={styles.menu}>
        <Button title="💬 Xem bình luận khách hàng" onPress={() => navigation.navigate('FeedbackScreen')} />
      </View>

      <View style={styles.menu}>
        <Button title="🚪 Đăng xuất" onPress={handleLogout} color="red" />
      </View>
    </View>
    
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
  menu: { marginVertical: 10, width: '80%' },
});

export default AdminHomeScreen;
