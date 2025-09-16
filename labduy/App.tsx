// App.tsx
import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SQLiteDatabase } from 'react-native-sqlite-storage';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ShopScreen from './src/screens/ShopScreen';
import AdminHomeScreen from './src/screens/AdminHomeScreen';
import ProductDetailScreen from './src/screens/ProductDetailScreen';
import UserManagementScreen from './src/screens/UserManagementScreen';
import EditUserScreen from './src/screens/EditUserScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import CartScreen from './src/screens/CartScreen';
import OrderListScreen from './src/screens/OrderListScreen';
import XemDonAdmin from './src/screens/XemDonAdmin';
import CommentScreen from './src/screens/CommentScreen';
import FeedbackScreen from './src/screens/FeedbackScreen';
import ReplyScreen from './src/screens/ReplyScreen';
import ProductManagementScreen from './src/screens/ProductManagementScreen';

import {
  getDBConnection,
  createTables,
  getUser,
  insertUser,
  User,
} from './src/database';

export type RootStackParamList = {
  LoginScreen: undefined;
  RegisterScreen: undefined;
  ShopScreen: undefined;
  ProductDetail: { productId: number };
  Checkout: { cart: any[] };
  CartScreen: { cart?: any[] };
  AdminScreen: undefined;
  UserManagementScreen: undefined;
  EditUserScreen: { userId: number };
  OrderList: undefined;
  XemDonAdmin: undefined;
  CommentScreen: { productId: number; username: string };
  FeedbackScreen: undefined;
  ReplyScreen: { commentId: number };
  ProductManagementScreen: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [db, setDb] = useState<SQLiteDatabase | null>(null);
  const [loadingDb, setLoadingDb] = useState(true);
  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);

  useEffect(() => {
    async function init() {
      try {
        const dbConnection = await getDBConnection();
        await createTables(dbConnection);

        // tạo admin mặc định nếu chưa có
        const admin = await getUser(dbConnection, 'admin', 'admin123');
        if (!admin) {
          await insertUser(dbConnection, 'admin', 'admin123', 'admin');
        }
        setDb(dbConnection);
      } catch (error) {
        console.error('Init DB error:', error);
      } finally {
        setLoadingDb(false);
      }
    }
    init();
  }, []);

  if (loadingDb || !db) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {!loggedInUser ? (
          <>
            {/* Màn hình đăng nhập/đăng ký */}
            <Stack.Screen name="LoginScreen" options={{ title: 'Đăng nhập' }}>
              {props => (
                <LoginScreen {...props} db={db} setLoggedInUser={setLoggedInUser} />
              )}
            </Stack.Screen>

            <Stack.Screen name="RegisterScreen" options={{ title: 'Đăng ký' }}>
              {props => <RegisterScreen {...props} db={db} />}
            </Stack.Screen>
          </>
        ) : (
          <>
            {/* Màn hình cho user */}
            <Stack.Screen name="ShopScreen" options={{ title: 'Shop sản phẩm' }}>
              {props => (
                <ShopScreen
                  {...props}
                  db={db}
                  user={loggedInUser}
                  setLoggedInUser={setLoggedInUser}
                />
              )}
            </Stack.Screen>

            <Stack.Screen name="ProductDetail" options={{ title: 'Chi tiết sản phẩm' }}>
              {props => <ProductDetailScreen {...props} db={db} user={loggedInUser} />}
            </Stack.Screen>

            <Stack.Screen name="Checkout" options={{ title: 'Đặt hàng' }}>
              {props => <CheckoutScreen {...props} db={db} user={loggedInUser} />}
            </Stack.Screen>

            <Stack.Screen name="CartScreen" options={{ title: 'Giỏ hàng' }}>
              {props => <CartScreen {...props} />}
            </Stack.Screen>

            <Stack.Screen name="OrderList" options={{ title: 'Đơn hàng của bạn' }}>
              {props => <OrderListScreen {...props} db={db} user={loggedInUser} />}
            </Stack.Screen>

            <Stack.Screen name="CommentScreen" options={{ title: 'Bình luận & Hỏi đáp' }}>
              {props => <CommentScreen {...props} db={db} user={loggedInUser} />}
            </Stack.Screen>

            {/* Màn hình riêng cho admin */}
            {loggedInUser.role === 'admin' && (
              <>
                <Stack.Screen name="AdminScreen" options={{ title: 'Quản trị' }}>
                  {props => (
                    <AdminHomeScreen
                      {...props}
                      db={db}
                      user={loggedInUser}
                      setLoggedInUser={setLoggedInUser}
                    />
                  )}
                </Stack.Screen>

                <Stack.Screen
                  name="ProductManagementScreen"
                  options={{ title: 'Quản lý sản phẩm' }}
                >
                  {props => <ProductManagementScreen {...props} db={db} />}
                </Stack.Screen>

                <Stack.Screen
                  name="UserManagementScreen"
                  options={{ title: 'Quản lý người dùng' }}
                >
                  {props => <UserManagementScreen {...props} db={db} user={loggedInUser} />}
                </Stack.Screen>

                <Stack.Screen
                  name="EditUserScreen"
                  options={{ title: 'Chỉnh sửa người dùng' }}
                >
                  {props => <EditUserScreen {...props} db={db} user={loggedInUser} />}
                </Stack.Screen>

                <Stack.Screen
                  name="XemDonAdmin"
                  options={{ title: 'Quản lý đơn hàng (Admin)' }}
                >
                  {props => <XemDonAdmin {...props} db={db} />}
                </Stack.Screen>

                <Stack.Screen
                  name="FeedbackScreen"
                  options={{ title: 'Bình luận khách hàng' }}
                >
                  {props => <FeedbackScreen {...props} db={db} />}
                </Stack.Screen>

                <Stack.Screen
                  name="ReplyScreen"
                  options={{ title: 'Phản hồi bình luận' }}
                >
                  {props => <ReplyScreen {...props} db={db} />}
                </Stack.Screen>
              </>
              
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
