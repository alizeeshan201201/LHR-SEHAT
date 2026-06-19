import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import HomeScreen from '../screens/HomeScreen';
import DonateStackNavigator from './DonateStackNavigator';
import SymptomsScreen from '../screens/SymptomsScreen';
import HospitalsScreen from '../screens/HospitalsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarIcon: ({ focused, color }) => {
          let iconName;
          let IconComponent = Ionicons;

          switch (route.name) {
            case 'HomeTab':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'DonateTab':
              iconName = focused ? 'heart' : 'heart-outline';
              break;
            case 'SymptomsTab':
              IconComponent = MaterialCommunityIcons;
              iconName = focused ? 'stethoscope' : 'stethoscope';
              break;
            case 'HospitalsTab':
              iconName = focused ? 'business' : 'business-outline';
              break;
            case 'ProfileTab':
              iconName = focused ? 'person-circle' : 'person-circle-outline';
              break;
            default:
              iconName = 'ellipse';
          }

          return (
            <View style={styles.iconWrapper}>
              <IconComponent name={iconName} size={28} color={color} />
              {focused && <View style={styles.activeDot} />}
            </View>
          );
        },
        tabBarActiveTintColor: '#0d9488',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: styles.tabBar,
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} />
      <Tab.Screen name="DonateTab" component={DonateStackNavigator} />
      <Tab.Screen name="SymptomsTab" component={SymptomsScreen} />
      <Tab.Screen name="HospitalsTab" component={HospitalsScreen} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e5e5',
    height: Platform.OS === 'ios' ? 85 : 62,
    paddingBottom: Platform.OS === 'ios' ? 22 : 8,
    paddingTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 12,
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#0d9488',
    marginTop: 4,
  },
});

export default TabNavigator;