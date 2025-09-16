import React, {useState} from 'react';
import {View, Text, TextInput, Button, Alert, StyleSheet} from 'react-native';
import {getUser} from '../database';

interface LoginScreenProps {
  navigation: any;
  db: any;
  setLoggedInUser: (user: any) => void;
}

export default function LoginScreen({
  navigation,
  db,
  setLoggedInUser,
}: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!db) return Alert.alert('Database chưa sẵn sàng');
    try {
      const user = await getUser(db, username, password);
      if (user) {
        setLoggedInUser(user);
        if (user.role === 'admin') {
          navigation.navigate('AdminScreen');
        } else {
          navigation.navigate('ShopScreen');
        }
      } else {
        Alert.alert('Sai tên đăng nhập hoặc mật khẩu');
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        Alert.alert('Lỗi khi đăng nhập', error.message);
      } else {
        Alert.alert('Lỗi khi đăng nhập', 'Đã có lỗi xảy ra');
      }
    }
  };

  return (
    <View style={{padding: 20}}>
      <Text>Đăng nhập</Text>
      <TextInput
        placeholder="Tên đăng nhập"
        value={username}
        onChangeText={setUsername}
        style={{borderWidth: 1, marginBottom: 10, padding: 5}}
      />
      <TextInput
        placeholder="Mật khẩu"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={{borderWidth: 1, marginBottom: 10, padding: 5}}
      />
      <View style={styles.container}>
        <Button title="Đăng nhập" onPress={handleLogin} />
        <Button
          title="Chưa có tài khoản? Đăng ký"
          onPress={() => navigation.navigate('RegisterScreen')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
});
