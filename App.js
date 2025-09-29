import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { initializeData } from './src/utils/dataHelper';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';  
import Dashboard from './src/screens/DashboardScreen';
import BottomTabs from './src/BottomTabs';
import CustomerDetailsScreen from './src/screens/CustomerDetailsScreen';  
import LeadDetailsScreen from './src/screens/LeadDetailsScreen';
import LeadsListScreen from './src/screens/LeadsListScreen';
import CustomersScreen from './src/screens/CustomerScreen';


const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => {
    initializeData();
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="BottomTabs" component={BottomTabs} />
        <Stack.Screen name="CustomerDetails" component={CustomerDetailsScreen} />
        <Stack.Screen name="LeadDetails" component={LeadDetailsScreen} />
        <Stack.Screen name="CustomersScreen" component={CustomersScreen} />
        <Stack.Screen name="LeadsList" component={LeadsListScreen} />
   


      </Stack.Navigator>
    </NavigationContainer>
  );
}