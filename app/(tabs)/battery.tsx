import { Ionicons } from '@expo/vector-icons';
import * as Battery from 'expo-battery';
import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

export default function BatteryTab() {
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [batteryState, setBatteryState] = useState<Battery.BatteryState>(Battery.BatteryState.UNKNOWN);
  const [lowPowerMode, setLowPowerMode] = useState<boolean>(false);
  const { currentTheme } = useTheme();

  const styles = createStyles(currentTheme);

  useEffect(() => {
    let batteryListener: any;

    const setupBatteryMonitoring = async () => {
      // Get initial battery state
      const level = await Battery.getBatteryLevelAsync();
      const state = await Battery.getBatteryStateAsync();
      const powerMode = await Battery.isLowPowerModeEnabledAsync();

      setBatteryLevel(level);
      setBatteryState(state);
      setLowPowerMode(powerMode);

      // Subscribe to battery changes
      batteryListener = Battery.addBatteryLevelListener(({ batteryLevel: newLevel }) => {
        setBatteryLevel(newLevel);
      });

      Battery.addBatteryStateListener(({ batteryState: newState }) => {
        setBatteryState(newState);
      });
    };

    setupBatteryMonitoring();

    return () => {
      if (batteryListener) {
        batteryListener.remove();
      }
    };
  }, []);

  const getBatteryColor = () => {
    if (batteryLevel === null) return '#666';
    if (batteryLevel > 0.5) return '#4CAF50'; // Green
    if (batteryLevel > 0.2) return '#FF9800'; // Orange
    return '#F44336'; // Red
  };

  const getBatteryIcon = () => {
    if (batteryState === Battery.BatteryState.CHARGING) {
      return 'battery-charging';
    }
    if (batteryLevel === null) return 'battery-dead';
    if (batteryLevel > 0.75) return 'battery-full';
    if (batteryLevel > 0.5) return 'battery-half';
    if (batteryLevel > 0.25) return 'battery-half';
    return 'battery-dead';
  };

  const getBatteryStatusText = () => {
    switch (batteryState) {
      case Battery.BatteryState.CHARGING:
        return 'Charging';
      case Battery.BatteryState.FULL:
        return 'Full';
      case Battery.BatteryState.UNPLUGGED:
        return 'Unplugged';
      case Battery.BatteryState.UNKNOWN:
      default:
        return 'Unknown';
    }
  };

  const getBatteryTips = () => {
    if (batteryLevel === null) return [];
    
    const tips = [];
    
    if (batteryLevel < 0.2) {
      tips.push('🔋 Battery critically low! Charge immediately.');
    }
    
    if (batteryLevel < 0.5 && batteryState === Battery.BatteryState.UNPLUGGED) {
      tips.push('💡 Consider charging soon to avoid shutdown.');
    }
    
    if (lowPowerMode) {
      tips.push('🔄 Low Power Mode is active. Some features may be limited.');
    }
    
    if (batteryState === Battery.BatteryState.CHARGING && batteryLevel > 0.8) {
      tips.push('⚡ Battery almost full. You can unplug to save energy.');
    }
    
    if (batteryLevel > 0.8 && batteryState === Battery.BatteryState.UNPLUGGED) {
      tips.push('👍 Battery level is good! You have plenty of power.');
    }

    if (tips.length === 0) {
      tips.push('🔋 Your battery is in good condition.');
    }

    return tips;
  };

  if (batteryLevel === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Battery Monitor</Text>
        <Ionicons name="battery-dead" size={80} color="#666" />
        <Text style={styles.loadingText}>Loading battery information...</Text>
      </View>
    );
  }

  const batteryTips = getBatteryTips();
  const batteryColor = getBatteryColor();
  const batteryPercent = Math.round(batteryLevel * 100);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Battery Monitor</Text>

      {/* Battery Icon and Level */}
      <View style={styles.batteryCard}>
        <Ionicons 
          name={getBatteryIcon()} 
          size={120} 
          color={batteryColor} 
        />
        <Text style={[styles.batteryLevel, { color: batteryColor }]}>
          {batteryPercent}%
        </Text>
        <Text style={styles.batteryStatus}>{getBatteryStatusText()}</Text>
        
        {/* Battery Level Bar */}
        <View style={styles.batteryBarContainer}>
          <View 
            style={[
              styles.batteryBar, 
              { 
                width: `${batteryPercent}%`,
                backgroundColor: batteryColor
              }
            ]} 
          />
        </View>
      </View>

      {/* Battery Details */}
      <View style={styles.detailsCard}>
        <Text style={styles.detailsTitle}>Battery Information</Text>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Status:</Text>
          <Text style={styles.detailValue}>{getBatteryStatusText()}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Level:</Text>
          <Text style={styles.detailValue}>{batteryPercent}%</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Low Power Mode:</Text>
          <Text style={styles.detailValue}>
            {lowPowerMode ? 'Enabled' : 'Disabled'}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Estimated Time:</Text>
          <Text style={styles.detailValue}>
            {batteryState === Battery.BatteryState.CHARGING 
              ? 'Charging...' 
              : batteryPercent > 80 
                ? '8+ hours remaining' 
                : batteryPercent > 50 
                  ? '5-7 hours remaining'
                  : batteryPercent > 20
                    ? '2-4 hours remaining'
                    : 'Less than 1 hour'
            }
          </Text>
        </View>
      </View>

      {/* Battery Tips */}
      <View style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>Battery Tips</Text>
        {batteryTips.map((tip, index) => (
          <View key={index} style={styles.tipItem}>
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        ))}
      </View>

      {/* Power Saving Tips */}
      <View style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>Power Saving Tips</Text>
        <Text style={styles.tipText}>• Reduce screen brightness</Text>
        <Text style={styles.tipText}>• Close unused apps</Text>
        <Text style={styles.tipText}>• Turn off Bluetooth and WiFi when not needed</Text>
        <Text style={styles.tipText}>• Enable auto-lock with shorter timeout</Text>
        <Text style={styles.tipText}>• Use dark mode to save battery on OLED screens</Text>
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
  batteryCard: {
    alignItems: 'center',
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    padding: 30,
    borderRadius: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  batteryLevel: {
    fontSize: 48,
    fontWeight: 'bold',
    marginVertical: 10,
  },
  batteryStatus: {
    fontSize: 18,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginBottom: 20,
  },
  batteryBarContainer: {
    width: width - 100,
    height: 20,
    backgroundColor: theme === 'dark' ? '#333' : '#e0e0e0',
    borderRadius: 10,
    overflow: 'hidden',
  },
  batteryBar: {
    height: '100%',
    borderRadius: 10,
  },
  detailsCard: {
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
  detailsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 16,
    color: theme === 'dark' ? '#cccccc' : '#666',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  tipsCard: {
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  tipItem: {
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: theme === 'dark' ? '#cccccc' : '#666',
    lineHeight: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: theme === 'dark' ? '#cccccc' : '#666',
    textAlign: 'center',
  },
});