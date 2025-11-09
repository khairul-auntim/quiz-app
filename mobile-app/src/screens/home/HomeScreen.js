import React, { useContext, useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Card, Button, ActivityIndicator } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthContext } from '../../context/AuthContext';
import api from '../../config/api';

const HomeScreen = ({ navigation }) => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/stats');
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const QuickActionCard = ({ title, icon, color, onPress }) => (
    <TouchableOpacity onPress={onPress} style={styles.quickActionCard}>
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        <Icon name={icon} size={32} color={color} />
      </View>
      <Text variant="bodyMedium" style={styles.quickActionText}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const StatCard = ({ label, value, icon, color }) => (
    <View style={styles.statCard}>
      <Icon name={icon} size={24} color={color} />
      <Text variant="headlineSmall" style={styles.statValue}>
        {value}
      </Text>
      <Text variant="bodySmall" style={styles.statLabel}>
        {label}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.greeting}>
          Welcome back, {user?.name}! 👋
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Ready to challenge yourself today?
        </Text>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text variant="titleLarge" style={styles.sectionTitle}>
          Quick Actions
        </Text>
        <View style={styles.quickActionsGrid}>
          <QuickActionCard
            title="Start Quiz"
            icon="play-circle"
            color="#3B82F6"
            onPress={() => navigation.navigate('Categories')}
          />
          <QuickActionCard
            title="Quick Practice"
            icon="lightning-bolt"
            color="#F59E0B"
            onPress={() => navigation.navigate('Practice')}
          />
          <QuickActionCard
            title="Browse Questions"
            icon="book-open"
            color="#10B981"
            onPress={() => navigation.navigate('BrowseQuestions')}
          />
          <QuickActionCard
            title="View Stats"
            icon="chart-bar"
            color="#8B5CF6"
            onPress={() => navigation.navigate('Stats')}
          />
        </View>
      </View>

      {/* Statistics Overview */}
      <View style={styles.section}>
        <Text variant="titleLarge" style={styles.sectionTitle}>
          Your Performance
        </Text>
        <Card style={styles.statsCard}>
          <Card.Content>
            <View style={styles.statsGrid}>
              <StatCard
                label="Quizzes Taken"
                value={stats?.totalQuizzes || 0}
                icon="clipboard-check"
                color="#3B82F6"
              />
              <StatCard
                label="Questions Answered"
                value={stats?.totalQuestions || 0}
                icon="help-circle"
                color="#10B981"
              />
              <StatCard
                label="Accuracy"
                value={`${stats?.overallAccuracy?.toFixed(0) || 0}%`}
                icon="target"
                color="#F59E0B"
              />
              <StatCard
                label="Current Streak"
                value={`${stats?.currentStreak || 0} days`}
                icon="fire"
                color="#EF4444"
              />
            </View>
          </Card.Content>
        </Card>
      </View>

      {/* Motivation Card */}
      {stats && stats.currentStreak >= 3 && (
        <Card style={styles.motivationCard}>
          <Card.Content>
            <View style={styles.motivationContent}>
              <Icon name="trophy" size={40} color="#F59E0B" />
              <View style={styles.motivationText}>
                <Text variant="titleMedium" style={styles.motivationTitle}>
                  Keep it up!
                </Text>
                <Text variant="bodyMedium">
                  You're on a {stats.currentStreak} day streak! 🔥
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#3B82F6',
  },
  greeting: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: '#E0E7FF',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1F2937',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  quickActionText: {
    textAlign: 'center',
    color: '#1F2937',
    fontWeight: '600',
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    elevation: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    alignItems: 'center',
    paddingVertical: 16,
  },
  statValue: {
    fontWeight: 'bold',
    marginTop: 8,
    color: '#1F2937',
  },
  statLabel: {
    color: '#6B7280',
    marginTop: 4,
  },
  motivationCard: {
    margin: 20,
    marginTop: 0,
    backgroundColor: '#FEF3C7',
  },
  motivationContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  motivationText: {
    marginLeft: 16,
    flex: 1,
  },
  motivationTitle: {
    fontWeight: 'bold',
    color: '#92400E',
    marginBottom: 4,
  },
});

export default HomeScreen;
