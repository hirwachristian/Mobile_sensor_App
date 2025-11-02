import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { TouchableOpacity } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function TabLayout() {
  const { currentTheme, theme, toggleTheme } = useTheme();

  const getThemeIcon = () => {
    if (theme === 'auto') return 'contrast';
    return theme === 'dark' ? 'moon' : 'sunny';
  };

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        headerShown: true,
        headerStyle: {
          backgroundColor: currentTheme === 'dark' ? '#1a1a1a' : '#ffffff',
        },
        headerTintColor: currentTheme === 'dark' ? '#ffffff' : '#000000',
        tabBarStyle: {
          backgroundColor: currentTheme === 'dark' ? '#1a1a1a' : '#ffffff',
        },
        headerRight: () => (
          <TouchableOpacity onPress={toggleTheme} style={{ marginRight: 15 }}>
            <Ionicons 
              name={getThemeIcon()} 
              size={24} 
              color={currentTheme === 'dark' ? '#ffffff' : '#000000'} 
            />
          </TouchableOpacity>
        ),
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Step Counter',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="footsteps" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="location"
        options={{
          title: 'Location',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="location" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="light"
        options={{
          title: 'Light Sensor',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="sunny" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="orientation"
        options={{
          title: 'Orientation',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="phone-portrait" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="compass"
        options={{
          title: 'Compass',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="compass" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="shake"
        options={{
          title: 'Shake Detection',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="notifications" size={size} color={color} />
          ),
        }}
      />
      {/* New Tabs */}
      <Tabs.Screen
        name="weather"
        options={{
          title: 'Weather',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="partly-sunny" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="battery"
        options={{
          title: 'Battery',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="battery-half" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="color-picker"
        options={{
          title: 'Color Picker',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="color-palette" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="flashlight"
        options={{
          title: 'Flashlight',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="flashlight" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}