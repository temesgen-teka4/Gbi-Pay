import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_KEY = '@gbi_pay_history';

export const getHistory = async () => {
  const history = await AsyncStorage.getItem(HISTORY_KEY);
  return history ? JSON.parse(history) : [];
};

export const saveBill = async (billData) => {
  const existing = await getHistory();
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify([billData, ...existing]));
  return true;
};

export const updateBillStatus = async (id, status) => {
  const history = await getHistory();
  const updated = history.map(b => b.id === id ? { ...b, status } : b);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
};

export const deleteBill = async (id) => {
  const history = await getHistory();
  const updated = history.filter(b => b.id !== id);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
};

export const clearHistory = async () => {
  await AsyncStorage.removeItem(HISTORY_KEY);
};