import * as Clipboard from 'expo-clipboard';
import React from 'react';
import { Alert, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { updateLatestBillStatus } from '../utils/Storage'; // Import the update utility

// This defines the types for your props
interface PaymentProps {
  amount: string;
  serviceType: string;
}

export const PaymentModal: React.FC<PaymentProps> = ({ amount, serviceType }) => {
  
  const handleTelebirr = async () => {
    // 1. Update the latest bill status to 'paid' in storage
    await updateLatestBillStatus('paid');

    // 2. Attempt to open the Telebirr App
    const url = 'telebirr://'; 
    
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        // Fallback: Open phone dialer with Telebirr USSD
        Linking.openURL('tel:*127#');
      }
    } catch (error) {
      // General fallback to USSD if Linking fails
      Linking.openURL('tel:*127#');
    }
  };

  const handleCBE = async () => {
    // 1. Update status to 'paid'
    await updateLatestBillStatus('paid');

    // 2. Dial CBE Birr USSD
    Linking.openURL('tel:*889#');
  };

  const copyAmount = async () => {
    await Clipboard.setStringAsync(amount);
    Alert.alert("Success", "Amount copied! Paste it in your bank app.");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Payment Method</Text>
      
      <TouchableOpacity style={styles.copyBox} onPress={copyAmount}>
        <Text style={styles.amountLabel}>Payable for {serviceType}:</Text>
        <Text style={styles.amountText}>{amount} ETB 📋</Text>
      </TouchableOpacity>

      <View style={styles.buttonRow}>
        <TouchableOpacity 
          style={[styles.payBtn, {backgroundColor: '#1a4789'}]} 
          onPress={handleCBE}
        >
          <Text style={styles.btnText}>CBE Birr</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.payBtn, {backgroundColor: '#2e7d32'}]} 
          onPress={handleTelebirr}
        >
          <Text style={styles.btnText}>Telebirr</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    backgroundColor: '#1C1C1E', 
    padding: 20, 
    borderRadius: 20, 
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#333'
  },
  title: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  copyBox: { 
    backgroundColor: '#000', 
    padding: 15, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginBottom: 20, 
    borderStyle: 'dashed', 
    borderWidth: 1, 
    borderColor: '#FFD700' 
  },
  amountLabel: { color: '#888', fontSize: 12, textTransform: 'capitalize' },
  amountText: { color: '#FFD700', fontSize: 24, fontWeight: 'bold' },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between' },
  payBtn: { flex: 1, marginHorizontal: 5, padding: 15, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold' }
});