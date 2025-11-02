import { Ionicons } from '@expo/vector-icons';
import { Pedometer } from 'expo-sensors';
import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useTheme } from '../context/ThemeContext';

const screenWidth = Dimensions.get('window').width;

export default function StepCounterTab() {
  const [steps, setSteps] = useState(0);
  const [distance, setDistance] = useState(0);
  const [isAvailable, setIsAvailable] = useState(false);
  const [distanceHistory, setDistanceHistory] = useState<number[]>([]);
  const { currentTheme } = useTheme();
  const maxDataPoints = 15;

  const styles = createStyles(currentTheme);

  useEffect(() => {
    let subscription: any;

    const subscribe = async () => {
      const pedometerAvailable = await Pedometer.isAvailableAsync();
      setIsAvailable(pedometerAvailable);
      
      if (pedometerAvailable) {
        subscription = Pedometer.watchStepCount(result => {
          const newSteps = result.steps;
          const newDistance = newSteps * 0.762; // Average step length in meters
          
          setSteps(newSteps);
          setDistance(newDistance);
          
          setDistanceHistory(prev => {
            const updated = [...prev, newDistance];
            if (updated.length > maxDataPoints) {
              return updated.slice(1);
            }
            return updated;
          });
        });
      }
    };

    subscribe();

    return () => {
      subscription && subscription.remove();
    };
  }, []);

  const chartData = {
    labels: distanceHistory.map((_, i) => ''),
    datasets: [{
      data: distanceHistory.length > 0 ? distanceHistory : [0],
      color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
      strokeWidth: 2
    }],
    legend: ['Distance Traveled (meters)']
  };

  const chartConfig = {
    backgroundColor: currentTheme === 'dark' ? '#1a1a1a' : '#ffffff',
    backgroundGradientFrom: currentTheme === 'dark' ? '#2d2d2d' : '#f5f5f5',
    backgroundGradientTo: currentTheme === 'dark' ? '#1a1a1a' : '#ffffff',
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
    labelColor: (opacity = 1) => currentTheme === 'dark' 
      ? `rgba(255, 255, 255, ${opacity})` 
      : `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: '#4caf50'
    }
  };

  if (!isAvailable) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Step Counter</Text>
        <Ionicons name="walk" size={80} color="#666" />
        <Text style={styles.error}>Step counter is not available on this device</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Step Counter</Text>
      
      {/* Walking Person Icon */}
      <View style={styles.personContainer}>
        <Ionicons 
          name="walk" 
          size={120} 
          color={steps > 0 ? "#4caf50" : "#ccc"} 
          style={steps > 0 ? styles.walkingAnimation : {}}
        />
        {steps > 0 && (
          <Ionicons 
            name="footsteps" 
            size={40} 
            color="#4caf50" 
            style={styles.footstepsAnimation}
          />
        )}
      </View>

      {/* Current Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Ionicons name="footsteps" size={24} color="#4caf50" />
          <Text style={styles.statValue}>{steps}</Text>
          <Text style={styles.statLabel}>Steps</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="navigate" size={24} color="#2196f3" />
          <Text style={styles.statValue}>{distance.toFixed(1)}</Text>
          <Text style={styles.statLabel}>Meters</Text>
        </View>
      </View>

      {/* Distance Progress Graph */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Distance Progress</Text>
        <LineChart
          data={chartData}
          width={screenWidth - 40}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
          withVerticalLines={false}
          withHorizontalLines={true}
          fromZero={true}
        />
      </View>

      {/* Progress Summary */}
      <View style={styles.summary}>
        <Text style={styles.summaryText}>
          You&apos;ve walked approximately {distance.toFixed(1)} meters ({steps} steps)
        </Text>
      </View>
    </View>
  );
}

const createStyles = (theme: 'light' | 'dark') => StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
    backgroundColor: theme === 'dark' ? '#121212' : '#f8f9fa',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  personContainer: {
    alignItems: 'center',
    marginVertical: 20,
    position: 'relative',
  },
  walkingAnimation: {
    transform: [{ translateY: 0 }],
  },
  footstepsAnimation: {
    position: 'absolute',
    bottom: -10,
    right: 20,
    opacity: 0.7,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginVertical: 20,
  },
  statItem: {
    alignItems: 'center',
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#fff',
    padding: 20,
    borderRadius: 16,
    minWidth: 120,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#ffffff' : '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 14,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginTop: 4,
  },
  chartContainer: {
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#fff',
    borderRadius: 16,
    padding: 16,
    marginVertical: 10,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: theme === 'dark' ? '#ffffff' : '#333',
  },
  chart: {
    borderRadius: 16,
  },
  summary: {
    marginTop: 20,
    padding: 16,
    backgroundColor: theme === 'dark' ? '#1b5e20' : '#e8f5e8',
    borderRadius: 12,
    width: '100%',
  },
  summaryText: {
    textAlign: 'center',
    color: theme === 'dark' ? '#a5d6a7' : '#2e7d32',
    fontSize: 14,
  },
  error: {
    color: theme === 'dark' ? '#ff6b6b' : 'red',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
});