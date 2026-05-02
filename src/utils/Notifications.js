import * as Notifications from 'expo-notifications';

// Configure how alerts look when the app is OPEN
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const schedulePaymentReminder = async (billType, amount, dateString) => {
  // 1. Request Permission
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') {
    alert('Permission for notifications was denied');
    return;
  }

  // 2. Convert string date to a Date object
  const triggerDate = new Date(dateString);
  triggerDate.setHours(9, 0, 0); // Set reminder for 9:00 AM on that day

  // 3. Schedule it
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "💸 Payment Reminder",
      body: `Your ${billType} bill of ${amount} ETB is due today!`,
      data: { type: billType },
    },
    trigger: triggerDate,
  });

  return id;
};