import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import DonateScreen from '../screens/DonateScreen';
import BloodDonationScreen from '../screens/BloodDonationScreen';
import OrganDonationScreen from '../screens/OrganDonationScreen';
import MoneyDonationScreen from '../screens/MoneyDonationScreen';
import AdminDonationApprovalScreen from '../screens/AdminDonationApprovalScreen';
import PatientCaseDetailsScreen from '../screens/PatientCaseDetailScreen';

const Stack = createNativeStackNavigator();

const DonateStackNavigator = ({ navigation }) => {
  React.useEffect(() => {
    const unsubscribe = navigation.addListener('tabPress', (e) => {
    
      const state = navigation.getState();
      const donateTabState = state?.routes?.find(r => r.name === 'DonateTab')?.state;
      if (donateTabState && donateTabState.index > 0) {
        e.preventDefault();
        navigation.navigate('DonateTab', { screen: 'DonateMain' });
      }
    });
    return unsubscribe;
  }, [navigation]);

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#f5f5f5' },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="DonateMain" component={DonateScreen} />
      <Stack.Screen name="BloodDonation" component={BloodDonationScreen} />
      <Stack.Screen name="OrganDonation" component={OrganDonationScreen} />
      <Stack.Screen name="MoneyDonation" component={MoneyDonationScreen} />
      <Stack.Screen name="AdminDonationApproval" component={AdminDonationApprovalScreen} />
      <Stack.Screen name="PatientCaseDetail" component={PatientCaseDetailsScreen} />
    </Stack.Navigator>
  );
};

export default DonateStackNavigator;