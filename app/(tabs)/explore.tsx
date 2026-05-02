import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { clearHistory, deleteBill, getHistory } from '../../src/utils/Storage';

export default function HistoryScreen() {
  const { t } = useTranslation();
  const [history, setHistory] = useState([]);
  const isFocused = useIsFocused();

  useEffect(() => { if (isFocused) load(); }, [isFocused]);
  const load = async () => setHistory(await getHistory());

  const confirmDelete = (id: string) => {
    if (Platform.OS === 'web') {
       if(window.confirm("Delete?")) deleteBill(id).then(load);
    } else {
       Alert.alert("Delete", "Are you sure?", [{text: "No"}, {text: "Yes", onPress: () => deleteBill(id).then(load)}]);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('history')}</Text>
        <TouchableOpacity onPress={() => clearHistory().then(load)}><Text style={{color: '#ff4444'}}>Clear All</Text></TouchableOpacity>
      </View>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity onLongPress={() => confirmDelete(item.id)} style={styles.card}>
            <View>
              <Text style={{color: '#fff', fontSize: 16, fontWeight: 'bold'}}>{item.type.toUpperCase()}</Text>
              <Text style={{color: '#888', fontSize: 12}}>{item.date}</Text>
            </View>
            <View style={{alignItems: 'flex-end'}}>
              <Text style={{color: '#FFD700', fontSize: 18, fontWeight: 'bold'}}>{item.amount} ETB</Text>
              <Text style={{color: item.status === 'paid' ? '#2E7D32' : '#C62828', fontSize: 10}}>{item.status.toUpperCase()}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 40, marginBottom: 20 },
  title: { color: '#FFD700', fontSize: 28, fontWeight: 'bold' },
  card: { backgroundColor: '#1C1C1E', padding: 15, borderRadius: 15, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }
});