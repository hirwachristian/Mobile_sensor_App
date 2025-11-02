import { Ionicons } from '@expo/vector-icons';
import * as MailComposer from 'expo-mail-composer';
import { Accelerometer } from 'expo-sensors';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, Vibration, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

// Shake detection configuration
const SHAKE_THRESHOLD = 1.5;
const SHAKE_TIMEOUT = 2000; // 2 seconds between notifications
const EMAIL_RECIPIENT = 'hirwac69@gmail.com';

export default function ShakeDetectionTab() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);
  const [lastShakeTime, setLastShakeTime] = useState(0);
  const [lastNotificationTime, setLastNotificationTime] = useState(0);
  const { currentTheme } = useTheme();

  const styles = createStyles(currentTheme);

  useEffect(() => {
    let subscription: any;

    const subscribe = () => {
      subscription = Accelerometer.addListener(accelerometerData => {
        if (!isEnabled) return;

        const { x, y, z } = accelerometerData;
        
        // Calculate acceleration magnitude
        const acceleration = Math.sqrt(x * x + y * y + z * z);
        
        // Check if shake is detected
        if (acceleration > SHAKE_THRESHOLD) {
          const currentTime = Date.now();
          
          // Prevent multiple shake detections in quick succession
          if (currentTime - lastShakeTime > 500) {
            handleShakeDetected(currentTime);
            setLastShakeTime(currentTime);
          }
        }
      });
    };

    if (isEnabled) {
      Accelerometer.setUpdateInterval(100); // Update every 100ms for better sensitivity
      subscribe();
    } else {
      if (subscription) {
        subscription.remove();
      }
    }

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, [isEnabled, lastShakeTime]);

  const handleShakeDetected = async (currentTime: number) => {
    // Update shake count
    setShakeCount(prev => prev + 1);
    
    // Vibrate phone for feedback
    Vibration.vibrate(500);
    
    // Check if we should send email (prevent spam)
    if (currentTime - lastNotificationTime > SHAKE_TIMEOUT) {
      await sendShakeNotification();
      setLastNotificationTime(currentTime);
    }
  };

  const sendShakeNotification = async () => {
    try {
      const isAvailable = await MailComposer.isAvailableAsync();
      
      if (!isAvailable) {
        Alert.alert(
          'Email Not Available',
          'Email composer is not available on this device. Shake was still detected!',
          [{ text: 'OK' }]
        );
        return;
      }

      const subject = '📱 Phone Shake Detected!';
      const body = `
Hello!

Your phone was just detected shaking at ${new Date().toLocaleString()}.

Shake Detection Details:
- Total shakes detected: ${shakeCount + 1}
- Shake threshold: ${SHAKE_THRESHOLD}
- Time: ${new Date().toLocaleString()}
- Device: React Native Sensor App

This is an automated notification from your sensor monitoring app.

Stay safe!
      `.trim();

      await MailComposer.composeAsync({
        recipients: [EMAIL_RECIPIENT],
        subject: subject,
        body: body,
        isHtml: false,
      });

    } catch (error) {
      console.log('Error sending email:', error);
      Alert.alert(
        'Error',
        'Failed to send email notification. Shake was still detected!',
        [{ text: 'OK' }]
      );
    }
  };

  const toggleShakeDetection = () => {
    const newValue = !isEnabled;
    setIsEnabled(newValue);
    
    if (newValue) {
      Alert.alert(
        'Shake Detection Enabled',
        `Your phone will now detect shaking motions and send email notifications to ${EMAIL_RECIPIENT} when significant shaking occurs.`,
        [{ text: 'OK' }]
      );
    }
  };

  const testShakeDetection = () => {
    Vibration.vibrate(200);
    setShakeCount(prev => prev + 1);
    Alert.alert(
      'Test Shake',
      'Shake detection test completed! The counter has been incremented.',
      [{ text: 'OK' }]
    );
  };

  const testEmailNotification = async () => {
    await sendShakeNotification();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Shake Detection</Text>
      
      {/* Status Card */}
      <View style={styles.statusCard}>
        <Ionicons 
          name={isEnabled ? "notifications" : "notifications-off"} 
          size={60} 
          color={isEnabled ? "#4CAF50" : "#FF6B6B"} 
        />
        <Text style={styles.statusText}>
          Shake Detection: {isEnabled ? 'ENABLED' : 'DISABLED'}
        </Text>
        <Text style={styles.statusSubtext}>
          {isEnabled 
            ? 'Shake your phone vigorously to test' 
            : 'Enable to start detecting shakes'
          }
        </Text>
      </View>

      {/* Toggle Switch */}
      <View style={styles.toggleContainer}>
        <Text style={styles.toggleLabel}>Enable Shake Detection</Text>
        <Switch
          value={isEnabled}
          onValueChange={toggleShakeDetection}
          trackColor={{ false: '#767577', true: '#81b0ff' }}
          thumbColor={isEnabled ? '#007AFF' : '#f4f3f4'}
        />
      </View>

      {/* Shake Counter */}
      <View style={styles.counterCard}>
        <Ionicons name="stats-chart" size={40} color="#007AFF" />
        <Text style={styles.counterNumber}>{shakeCount}</Text>
        <Text style={styles.counterLabel}>Total Shakes Detected</Text>
      </View>

      {/* Configuration Info */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Configuration</Text>
        <View style={styles.infoRow}>
          <Ionicons name="speedometer" size={16} color="#666" />
          <Text style={styles.infoText}>Sensitivity: High (Threshold: {SHAKE_THRESHOLD})</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="mail" size={16} color="#666" />
          <Text style={styles.infoText}>Email: {EMAIL_RECIPIENT}</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="time" size={16} color="#666" />
          <Text style={styles.infoText}>Cooldown: {SHAKE_TIMEOUT/1000} seconds between emails</Text>
        </View>
      </View>

      {/* Test Buttons */}
      <View style={styles.testButtons}>
        <View style={styles.testButtonContainer}>
          <Ionicons name="phone-portrait" size={20} color="#FFF" />
          <Text style={styles.testButtonText} onPress={testShakeDetection}>
            Test Shake
          </Text>
        </View>
        
        <View style={styles.testButtonContainer}>
          <Ionicons name="mail" size={20} color="#FFF" />
          <Text style={styles.testButtonText} onPress={testEmailNotification}>
            Test Email
          </Text>
        </View>
      </View>

      {/* Instructions */}
      <View style={styles.instructions}>
        <Text style={styles.instructionsTitle}>How to Use:</Text>
        <Text style={styles.instructionsText}>1. Enable shake detection with the toggle</Text>
        <Text style={styles.instructionsText}>2. Shake your phone vigorously</Text>
        <Text style={styles.instructionsText}>3. App will vibrate and send email notification</Text>
        <Text style={styles.instructionsText}>4. Use test buttons to verify functionality</Text>
      </View>
    </View>
  );
}

const createStyles = (theme: 'light' | 'dark') => StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: theme === 'dark' ? '#121212' : '#f8f9fa',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  statusCard: {
    alignItems: 'center',
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    padding: 30,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 10,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  statusSubtext: {
    fontSize: 14,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginTop: 5,
    textAlign: 'center',
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  counterCard: {
    alignItems: 'center',
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  counterNumber: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#007AFF',
    marginVertical: 10,
  },
  counterLabel: {
    fontSize: 14,
    color: theme === 'dark' ? '#cccccc' : '#666',
  },
  infoCard: {
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginLeft: 8,
  },
  testButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  testButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flex: 0.48,
    justifyContent: 'center',
  },
  testButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  instructions: {
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  instructionsText: {
    fontSize: 14,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginBottom: 5,
  },
});