// src/navigation/BottomTabs.js
import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import DashboardScreen from './screens/DashboardScreen';
import AddLeadScreen from './screens/AddLeadScreen';
import ContactUsScreen from './screens/ContactUsScreen';
import AccountScreen from './screens/AccountScreen';
import LeadsListScreen from './screens/LeadsListScreen';

const Tab = createBottomTabNavigator();

// Custom Floating Button Component
const CustomTabBarButton = ({ children, onPress }) => (
  <TouchableOpacity
    style={styles.floatingButton}
    onPress={onPress}
    activeOpacity={0.85}
  >
    <View style={styles.floatingButtonInner}>
      {children}
    </View>
  </TouchableOpacity>
);

// Empty placeholder component for the middle tab
const EmptyScreen = () => null;

export default function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#EF4444',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      {/* Dashboard Tab */}
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="home-outline" color={color} size={26} />
          ),
        }}
      />

      {/* Leads Tab */}
      <Tab.Screen
        name="Leads"
        component={LeadsListScreen}
        options={{
          tabBarLabel: 'Leads',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="format-list-bulleted" color={color} size={26} />
          ),
        }}
      />

      {/* Center Floating Add Button */}
      <Tab.Screen
        name="AddLead"
        component={AddLeadScreen}
        options={{
          tabBarLabel: '',
          tabBarIcon: () => null,
          tabBarButton: (props) => (
            <CustomTabBarButton {...props}>
              <MaterialCommunityIcons name="plus" color="white" size={36} />
            </CustomTabBarButton>
          ),
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate('AddLead');
          },
        })}
      />

      {/* Contact Us Tab */}
      <Tab.Screen
        name="ContactUs"
        component={ContactUsScreen}
        options={{
          tabBarLabel: 'Contact Us',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="phone-outline" color={color} size={26} />
          ),
        }}
      />

      {/* Account Tab */}
      <Tab.Screen
        name="Account"
        component={AccountScreen}
        options={{
          tabBarLabel: 'Account',
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="account-outline" color={color} size={26} />
          ),
        }}
      />

      {/* Hidden AddLead Screen */}
    
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 70,
    paddingBottom: 10,
    paddingTop: 8,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  tabBarLabel: {
    fontSize: 10,
    fontWeight: '500',
    marginTop: 4,
  },
  floatingButton: {
    top: -28,
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
  },
  floatingButtonInner: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
});
