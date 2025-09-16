import React, {useEffect, useState} from 'react';
import {View, Text, FlatList, Button, Alert} from 'react-native';
import {SQLiteDatabase} from 'react-native-sqlite-storage';
import {getAllUsers, deleteUser} from '../database';

// Khai báo kiểu dữ liệu props
type Props = {
  navigation: any;
  route: any;
  db: SQLiteDatabase;
  user: {
    username: string;
    role: 'admin' | 'user';
  };
};

export default function UserManagementScreen({navigation, db, user}: Props) {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    if (!db) {
      Alert.alert('Không có kết nối database!');
      navigation.goBack();
      return;
    }
    loadUsers();
  }, [db]);

  const loadUsers = async () => {
    try {
      const allUsers = await getAllUsers(db);
      setUsers(allUsers);
    } catch (error) {
      console.error('Lỗi load users:', error);
    }
  };

  const handleDelete = (id: number) => {
    Alert.alert(
      'Xác nhận',
      'Bạn có muốn xoá người dùng này?',
      [
        {text: 'Huỷ', style: 'cancel'},
        {
          text: 'Xoá',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteUser(db, id);
              await loadUsers();
            } catch (error) {
              console.error('Lỗi xoá user:', error);
            }
          },
        },
      ],
      {cancelable: true},
    );
  };

  return (
    <View style={{flex: 1, padding: 16}}>
      <Text style={{fontSize: 20, marginBottom: 12}}>Quản lý người dùng</Text>
      <Text>Role hiện tại: {user.role}</Text>
      <FlatList
        data={users}
        keyExtractor={item => item.id.toString()}
        renderItem={({item}) => (
          <View
            style={{
              padding: 10,
              marginBottom: 10,
              backgroundColor: '#eee',
              borderRadius: 5,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
            <Text>
              {item.username} ({item.role})
            </Text>
            {user.role === 'admin' && (
              <View style={{flexDirection: 'row'}}>
                <Button
                  title="Chỉnh sửa"
                  onPress={() =>
                    navigation.navigate('EditUserScreen', {user: item})
                  }
                />
                <View style={{width: 10}} />
                <Button
                  title="Xoá"
                  color="red"
                  onPress={() => handleDelete(item.id)}
                />
              </View>
            )}
          </View>
        )}
      />
    </View>
  );
}
