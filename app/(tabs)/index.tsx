import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

// --- CORRECTED PATHS ---
import { PaymentModal } from '../../src/components/PaymentModal';
import i18n from '../../src/i18n/i18n'; // Path to your folder + config file
import { schedulePaymentReminder } from '../../src/utils/Notifications';
import { saveBill } from '../../src/utils/Storage';

// Web-safe check for the native picker
let DateTimePicker: any;
if (Platform.OS !== 'web') {
  try {
    DateTimePicker = require('@react-native-community/datetimepicker').default;
  } catch (e) {
    console.warn("Native DateTimePicker not found.");
  }
}

export default function HomeScreen() {
  const { t } = useTranslation();
  const [prevReading, setPrevReading] = useState('');
  const [currReading, setCurrReading] = useState('');
  const [totalAmount, setTotalAmount] = useState(0);
  const [serviceType, setServiceType] = useState('electricity');
  const [dueDate, setDueDate] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);
  const [hasReminder, setHasReminder] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  // Calculation Logic: (Current - Previous) * Rate
  useEffect(() => {
    const prev = parseFloat(prevReading) || 0;
    const curr = parseFloat(currReading) || 0;
    if (curr >= prev) {
      const rate = serviceType === 'electricity' ? 0.35 : 10.50;
      setTotalAmount((curr - prev) * rate);
    } else { 
      setTotalAmount(0); 
    }
  }, [prevReading, currReading, serviceType]);

  const handleSave = async () => {
    if (totalAmount <= 0) {
      return Alert.alert("Error", "Current reading must be higher than previous.");
    }
    
    const bill = {
      id: Date.now().toString(),
      type: serviceType,
      amount: totalAmount.toFixed(2),
      date: new Date().toLocaleDateString(),
      status: 'unpaid',
      dueDate: hasReminder ? dueDate.toISOString() : null,
    };

    const isSaved = await saveBill(bill);
    if (isSaved) {
      if (hasReminder && Platform.OS !== 'web') {
        await schedulePaymentReminder(serviceType, bill.amount, dueDate.toISOString());
      }
      setShowPayment(true);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.headerRow}>
        <Text style={styles.header}>{t('greeting')}</Text>
        <TouchableOpacity 
          style={styles.langToggle}
          onPress={() => i18n.changeLanguage(i18n.language === 'en' ? 'am' : 'en')}
        >
          <Text style={styles.langToggleText}>
            {i18n.language === 'en' ? 'አማርኛ' : 'English'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={styles.typeRow}>
          <TouchableOpacity 
            style={[styles.typeBtn, serviceType === 'electricity' && styles.activeBtn]} 
            onPress={() => setServiceType('electricity')}
          >
            <Text style={{color: serviceType === 'electricity' ? '#000' : '#888', fontWeight: 'bold'}}>⚡ Electricity</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.typeBtn, serviceType === 'water' && styles.activeBtn]} 
            onPress={() => setServiceType('water')}
          >
            <Text style={{color: serviceType === 'water' ? '#000' : '#888', fontWeight: 'bold'}}>💧 Water</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>{t('prev')}</Text>
        <TextInput 
          style={styles.input} 
          keyboardType="numeric" 
          value={prevReading} 
          onChangeText={setPrevReading} 
          placeholder="0" 
          placeholderTextColor="#444" 
        />
        
        <Text style={styles.label}>{t('curr')}</Text>
        <TextInput 
          style={styles.input} 
          keyboardType="numeric" 
          value={currReading} 
          onChangeText={setCurrReading} 
          placeholder="0" 
          placeholderTextColor="#444" 
        />

        <View style={styles.resultBox}>
          <Text style={{color: '#888', marginBottom: 5}}>{t('total')}</Text>
          <Text style={styles.resultText}>{totalAmount.toFixed(2)} ETB</Text>
        </View>

        <TouchableOpacity 
          style={[styles.notiBtn, hasReminder && styles.notiBtnActive]} 
          onPress={() => Platform.OS === 'web' ? setHasReminder(true) : setShowCalendar(true)}
        >
          <Text style={{color: '#FFD700', fontWeight: 'bold'}}>
            {hasReminder ? `🔔 ${dueDate.toLocaleDateString()}` : t('noti')}
          </Text>
        </TouchableOpacity>

        {showCalendar && Platform.OS !== 'web' && DateTimePicker && (
          <DateTimePicker 
            value={dueDate} 
            mode="date" 
            minimumDate={new Date()}
            onChange={(e:any, d?:Date) => {
              setShowCalendar(false); 
              if(d){ setDueDate(d); setHasReminder(true); }
            }} 
          />
        )}

        <TouchableOpacity style={styles.mainBtn} onPress={handleSave}>
          <Text style={styles.mainBtnText}>{t('calc')}</Text>
        </TouchableOpacity>
      </View>

      {showPayment && (
        <View style={{marginTop: 20}}>
          <PaymentModal amount={totalAmount.toFixed(2)} serviceType={serviceType} />
        </View>
      )}
      
      <View style={{height: 40}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 40, alignItems: 'center' },
  header: { color: '#FFD700', fontSize: 30, fontWeight: 'bold' },
  langToggle: { padding: 8, backgroundColor: '#1C1C1E', borderRadius: 10, borderWidth: 1, borderColor: '#333' },
  langToggleText: { color: '#FFD700', fontWeight: 'bold' },
  card: { backgroundColor: '#1C1C1E', padding: 20, borderRadius: 25, marginTop: 20, borderWidth: 1, borderColor: '#333' },
  typeRow: { flexDirection: 'row', marginBottom: 20 },
  typeBtn: { flex: 1, padding: 12, alignItems: 'center', backgroundColor: '#2C2C2E', borderRadius: 10, marginHorizontal: 5 },
  activeBtn: { backgroundColor: '#FFD700' },
  label: { color: '#888', fontSize: 12, marginBottom: 5, marginLeft: 5 },
  input: { backgroundColor: '#000', color: '#FFD700', padding: 15, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: '#444', fontSize: 16 },
  resultBox: { alignItems: 'center', marginVertical: 15, padding: 20, backgroundColor: '#000', borderRadius: 15, borderWidth: 1, borderColor: '#FFD700' },
  resultText: { color: '#FFD700', fontSize: 32, fontWeight: 'bold' },
  notiBtn: { padding: 15, alignItems: 'center', backgroundColor: '#2C2C2E', borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: '#444' },
  notiBtnActive: { borderColor: '#FFD700', backgroundColor: '#252500' },
  mainBtn: { backgroundColor: '#FFD700', padding: 18, borderRadius: 15, alignItems: 'center' },
  mainBtnText: { color: '#000', fontWeight: 'bold', fontSize: 18 }
});