import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const WEATHER_API_KEY = 'demo_key'; // You'll need to get a free API key from OpenWeatherMap

interface WeatherData {
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
  pressure: number;
  icon: string;
  city: string;
}

export default function WeatherTab() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const { currentTheme } = useTheme();

  const styles = createStyles(currentTheme);

  useEffect(() => {
    getWeatherData();
  }, []);

  const getWeatherData = async () => {
    try {
      setLoading(true);
      
      // Get location permission
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission is required for weather data');
        setLoading(false);
        return;
      }

      // Get current location
      let location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // Fetch weather data (using demo - you'll need a real API key)
      // For now, we'll use mock data since we don't have a real API key
      const mockWeather: WeatherData = {
        temperature: Math.round(Math.random() * 30 + 10), // 10-40°C
        description: ['Sunny', 'Cloudy', 'Partly Cloudy', 'Rainy'][Math.floor(Math.random() * 4)],
        humidity: Math.round(Math.random() * 50 + 30), // 30-80%
        windSpeed: Math.round(Math.random() * 20 + 1), // 1-20 km/h
        pressure: Math.round(Math.random() * 200 + 1000), // 1000-1200 hPa
        icon: 'sunny',
        city: 'Current Location'
      };

      setWeather(mockWeather);
      setError('');
      
    } catch (err) {
      setError('Failed to fetch weather data');
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIcon = (description: string) => {
    const desc = description.toLowerCase();
    if (desc.includes('sunny') || desc.includes('clear')) return 'sunny';
    if (desc.includes('cloud')) return 'cloudy';
    if (desc.includes('rain')) return 'rainy';
    if (desc.includes('snow')) return 'snow';
    if (desc.includes('thunder')) return 'thunderstorm';
    return 'partly-sunny';
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Weather</Text>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Getting weather data...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Weather</Text>
        <Ionicons name="cloud-offline" size={80} color="#FF6B6B" />
        <Text style={styles.errorText}>{error}</Text>
        <Text style={styles.retryText} onPress={getWeatherData}>
          Tap to retry
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Current Weather</Text>

      {weather && (
        <>
          {/* Main Weather Card */}
          <View style={styles.weatherCard}>
            <Ionicons 
              name={getWeatherIcon(weather.description)} 
              size={80} 
              color="#FFA500" 
            />
            <Text style={styles.temperature}>{weather.temperature}°C</Text>
            <Text style={styles.description}>{weather.description}</Text>
            <Text style={styles.city}>{weather.city}</Text>
          </View>

          {/* Weather Details */}
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Ionicons name="water" size={24} color="#007AFF" />
              <Text style={styles.detailValue}>{weather.humidity}%</Text>
              <Text style={styles.detailLabel}>Humidity</Text>
            </View>

            <View style={styles.detailItem}>
              <Ionicons name="speedometer" size={24} color="#007AFF" />
              <Text style={styles.detailValue}>{weather.windSpeed} km/h</Text>
              <Text style={styles.detailLabel}>Wind Speed</Text>
            </View>

            <View style={styles.detailItem}>
              <Ionicons name="compass" size={24} color="#007AFF" />
              <Text style={styles.detailValue}>{weather.pressure} hPa</Text>
              <Text style={styles.detailLabel}>Pressure</Text>
            </View>

            <View style={styles.detailItem}>
              <Ionicons name="thermometer" size={24} color="#007AFF" />
              <Text style={styles.detailValue}>
                {Math.round((weather.temperature * 9/5) + 32)}°F
              </Text>
              <Text style={styles.detailLabel}>Temperature</Text>
            </View>
          </View>

          {/* Weather Tips */}
          <View style={styles.tipsCard}>
            <Text style={styles.tipsTitle}>Weather Tips</Text>
            {weather.temperature > 30 && (
              <Text style={styles.tipText}>🌡️ It&apos;s hot! Stay hydrated and avoid prolonged sun exposure.</Text>
            )}
            {weather.temperature < 10 && (
              <Text style={styles.tipText}>🧥 It&apos;s cold! Dress warmly and layer your clothing.</Text>
            )}
            {weather.description.toLowerCase().includes('rain') && (
              <Text style={styles.tipText}>☔ Rain expected! Don&apos;t forget your umbrella.</Text>
            )}
            {weather.windSpeed > 15 && (
              <Text style={styles.tipText}>💨 Windy conditions! Secure loose objects outdoors.</Text>
            )}
          </View>
        </>
      )}

      <Text style={styles.note}>
        Note: Using demo data. Get a free API key from OpenWeatherMap for real data.
      </Text>
    </ScrollView>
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
  weatherCard: {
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
  temperature: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginVertical: 10,
  },
  description: {
    fontSize: 20,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginBottom: 5,
  },
  city: {
    fontSize: 16,
    color: theme === 'dark' ? '#999999' : '#888',
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  detailItem: {
    alignItems: 'center',
    backgroundColor: theme === 'dark' ? '#1e1e1e' : '#ffffff',
    padding: 15,
    borderRadius: 12,
    width: '48%',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: theme === 'dark' ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#ffffff' : '#333',
    marginVertical: 5,
  },
  detailLabel: {
    fontSize: 12,
    color: theme === 'dark' ? '#cccccc' : '#666',
  },
  tipsCard: {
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
  tipsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme === 'dark' ? '#ffffff' : '#333',
    marginBottom: 10,
  },
  tipText: {
    fontSize: 14,
    color: theme === 'dark' ? '#cccccc' : '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: theme === 'dark' ? '#cccccc' : '#666',
    textAlign: 'center',
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: '#FF6B6B',
    textAlign: 'center',
  },
  retryText: {
    marginTop: 10,
    fontSize: 16,
    color: '#007AFF',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  note: {
    fontSize: 12,
    color: theme === 'dark' ? '#666' : '#999',
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 10,
  },
});