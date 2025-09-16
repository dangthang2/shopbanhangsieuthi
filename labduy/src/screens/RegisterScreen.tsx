import React, {useState} from 'react';
import {View, Text, TextInput, Button, Alert} from 'react-native';
import {insertUser, getUser} from '../database';

interface RegisterScreenProps {
  navigation: any;
  db: any;
}

export default function RegisterScreen({navigation, db}: RegisterScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');

  const handleRegister = async () => {
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    if (!db) return Alert.alert('Lỗi', 'Database chưa sẵn sàng');
    if (!trimmedUsername || !trimmedPassword)
      return Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
    if (trimmedPassword !== passwordConfirm.trim())
      return Alert.alert('Lỗi', 'Mật khẩu xác nhận không đúng');

    try {
      // ⚠️ Chỉ kiểm tra theo username (không cần so cả password)
      const existingUser = await getUser(db, trimmedUsername, '');
      if (existingUser) return Alert.alert('Lỗi', 'Tên tài khoản đã tồn tại');

      await insertUser(db, trimmedUsername, trimmedPassword, 'user');
      Alert.alert('Thành công', 'Đăng ký thành công, mời bạn đăng nhập');
      navigation.navigate('LoginScreen');
    } catch (e) {
      Alert.alert('Lỗi', 'Đăng ký tài khoản thất bại');
      console.log('Đăng ký thất bại:', e);
    }
  };

  return (
    <View style={{padding: 20}}>
      <Text style={{fontSize: 18, marginBottom: 10}}>Đăng ký</Text>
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
      <TextInput
        placeholder="Xác nhận mật khẩu"
        value={passwordConfirm}
        onChangeText={setPasswordConfirm}
        secureTextEntry
        style={{borderWidth: 1, marginBottom: 10, padding: 5}}
      />
      <Button title="Đăng ký" onPress={handleRegister} />
      <Button title="Quay lại đăng nhập" onPress={() => navigation.goBack()} />
    </View>
  );
}
