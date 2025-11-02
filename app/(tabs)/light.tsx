import { Ionicons } from '@expo/vector-icons';
import { LightSensor } from 'expo-sensors';
import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

export default function LightSensorTab() {
  const [lux, setLux] = useState(0);
  const [luxHistory, setLuxHistory] = useState<number[]>([]);
  const maxDataPoints = 20;

  useEffect(() => {
    let subscription: any;

    const subscribe = async () => {
      subscription = LightSensor.addListener(data => {
        const newLux = data.illuminance;
        setLux(newLux);
        
        // Update history for graph
        setLuxHistory(prev => {
          const updated = [...prev, newLux];
          if (updated.length > maxDataPoints) {
            return updated.slice(1);
          }
          return updated;
        });
      });
    };

    subscribe();

    return () => {
      subscription && subscription.remove();
    };
  }, []);

  const getLightLevel = (lux: number) => {
    if (lux < 10) return { level: 'Dark', icon: 'moon', color: '#1a237e' };
    if (lux < 50) return { level: 'Dim', icon: 'cloudy-night', color: '#283593' };
    if (lux < 100) return { level: 'Normal', icon: 'partly-sunny', color: '#303f9f' };
    if (lux < 1000) return { level: 'Bright', icon: 'sunny', color: '#ffa000' };
    return { level: 'Very Bright', icon: 'flash', color: '#ffd600' };
  };

  const lightInfo = getLightLevel(lux);

  const chartData = {
    labels: luxHistory.map((_, i) => ''),
    datasets: [{
      data: luxHistory.length > 0 ? luxHistory : [0],
      color: (opacity = 1) => `rgba(255, 168, 0, ${opacity})`,
      strokeWidth: 2
    }],
    legend: ['Light Intensity (Lux)']
  };

  const chartConfig = {
    backgroundColor: '#000000',
    backgroundGradientFrom: '#1a1a1a',
    backgroundGradientTo: '#2d2d2d',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(255, 168, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    style: {
      borderRadius: 16
    },
    propsForDots: {
      r: '3',
      strokeWidth: '2',
      stroke: '#ffa800'
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: lightInfo.color }]}>
      <Text style={styles.title}>Light Sensor</Text>
      
      {/* Current Light Level */}
      <View style={styles.currentLevel}>
        <Ionicons name={lightInfo.icon as any} size={80} color="#FFF" />
        <Text style={styles.lightLevel}>{lightInfo.level}</Text>
        <Text style={styles.luxValue}>{lux.toFixed(1)} lux</Text>
      </View>

      {/* Light Intensity Graph */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Light Intensity Over Time</Text>
        <LineChart
          data={chartData}
          width={screenWidth - 40}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
          withVerticalLines={false}
          withHorizontalLines={true}
          withHorizontalLabels={true}
          withVerticalLabels={true}
          fromZero={true}
        />
      </View>

      {/* Light Level Guide */}
      <View style={styles.guide}>
        <Text style={styles.guideTitle}>Light Level Guide:</Text>
        <View style={styles.guideItems}>
          <View style={styles.guideItem}>
            <Ionicons name="moon" size={16} color="#FFF" />
            <Text style={styles.guideText}>Dark: 0-10 lux</Text>
          </View>
          <View style={styles.guideItem}>
            <Ionicons name="cloudy-night" size={16} color="#FFF" />
            <Text style={styles.guideText}>Dim: 10-50 lux</Text>
          </View>
          <View style={styles.guideItem}>
            <Ionicons name="partly-sunny" size={16} color="#FFF" />
            <Text style={styles.guideText}>Normal: 50-100 lux</Text>
          </View>
          <View style={styles.guideItem}>
            <Ionicons name="sunny" size={16} color="#FFF" />
            <Text style={styles.guideText}>Bright: 100-1000 lux</Text>
          </View>
          <View style={styles.guideItem}>
            <Ionicons name="flash" size={16} color="#FFF" />
            <Text style={styles.guideText}>Very Bright: 1000+ lux</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#FFF',
    textAlign: 'center',
  },
  currentLevel: {
    alignItems: 'center',
    marginVertical: 20,
  },
  lightLevel: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 10,
  },
  luxValue: {
    fontSize: 18,
    color: '#FFF',
    marginTop: 5,
  },
  chartContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    marginVertical: 10,
  },
  chartTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  chart: {
    borderRadius: 16,
  },
  guide: {
    marginTop: 20,
  },
  guideTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  guideItems: {
    gap: 8,
  },
  guideItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  guideText: {
    color: '#FFF',
    fontSize: 14,
  },
});