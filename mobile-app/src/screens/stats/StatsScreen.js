import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, ActivityIndicator, SegmentedButtons } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import api from '../../config/api';

const StatsScreen = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('overall');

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

  const StatCard = ({ icon, label, value, color }) => (
    <Card style={styles.statCard}>
      <Card.Content style={styles.statContent}>
        <View style={[styles.iconCircle, { backgroundColor: color + '20' }]}>
          <Icon name={icon} size={28} color={color} />
        </View>
        <Text variant="headlineMedium" style={styles.statValue}>
          {value}
        </Text>
        <Text variant="bodyMedium" style={styles.statLabel}>
          {label}
        </Text>
      </Card.Content>
    </Card>
  );

  const CategoryStatCard = ({ category }) => (
    <Card style={styles.categoryCard}>
      <Card.Content>
        <View style={styles.categoryHeader}>
          <Text variant="titleMedium" style={styles.categoryName}>
            {category.category.name}
          </Text>
          <Text variant="titleLarge" style={styles.categoryScore}>
            {category.averageScore.toFixed(0)}%
          </Text>
        </View>
        <View style={styles.categoryStats}>
          <View style={styles.categoryStat}>
            <Text variant="bodySmall" style={styles.categoryStatLabel}>
              Quizzes
            </Text>
            <Text variant="bodyLarge" style={styles.categoryStatValue}>
              {category.totalQuizzes}
            </Text>
          </View>
          <View style={styles.categoryStat}>
            <Text variant="bodySmall" style={styles.categoryStatLabel}>
              Best Score
            </Text>
            <Text variant="bodyLarge" style={styles.categoryStatValue}>
              {category.bestScore.toFixed(0)}%
            </Text>
          </View>
          <View style={styles.categoryStat}>
            <Text variant="bodySmall" style={styles.categoryStatLabel}>
              Correct
            </Text>
            <Text variant="bodyLarge" style={styles.categoryStatValue}>
              {category.correctAnswers}
            </Text>
          </View>
        </View>
      </Card.Content>
    </Card>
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
        <Text variant="headlineMedium" style={styles.title}>
          Your Statistics
        </Text>
      </View>

      <View style={styles.content}>
        <SegmentedButtons
          value={view}
          onValueChange={setView}
          buttons={[
            { value: 'overall', label: 'Overall' },
            { value: 'categories', label: 'Categories' },
          ]}
          style={styles.segmented}
        />

        {view === 'overall' ? (
          <>
            <View style={styles.statsGrid}>
              <StatCard
                icon="clipboard-check"
                label="Total Quizzes"
                value={stats?.totalQuizzes || 0}
                color="#3B82F6"
              />
              <StatCard
                icon="help-circle"
                label="Questions"
                value={stats?.totalQuestions || 0}
                color="#10B981"
              />
            </View>
            <View style={styles.statsGrid}>
              <StatCard
                icon="check-circle"
                label="Correct"
                value={stats?.correctAnswers || 0}
                color="#10B981"
              />
              <StatCard
                icon="close-circle"
                label="Wrong"
                value={stats?.wrongAnswers || 0}
                color="#EF4444"
              />
            </View>
            <View style={styles.statsGrid}>
              <StatCard
                icon="target"
                label="Accuracy"
                value={`${stats?.overallAccuracy?.toFixed(1) || 0}%`}
                color="#F59E0B"
              />
              <StatCard
                icon="fire"
                label="Streak"
                value={`${stats?.currentStreak || 0} days`}
                color="#EF4444"
              />
            </View>

            <Card style={styles.infoCard}>
              <Card.Content>
                <View style={styles.infoRow}>
                  <Icon name="trophy" size={24} color="#F59E0B" />
                  <View style={styles.infoText}>
                    <Text variant="bodySmall" style={styles.infoLabel}>
                      Longest Streak
                    </Text>
                    <Text variant="titleMedium" style={styles.infoValue}>
                      {stats?.longestStreak || 0} days
                    </Text>
                  </View>
                </View>
                <View style={styles.infoRow}>
                  <Icon name="clock" size={24} color="#3B82F6" />
                  <View style={styles.infoText}>
                    <Text variant="bodySmall" style={styles.infoLabel}>
                      Total Time Spent
                    </Text>
                    <Text variant="titleMedium" style={styles.infoValue}>
                      {Math.floor((stats?.totalTimeSpent || 0) / 60)} minutes
                    </Text>
                  </View>
                </View>
              </Card.Content>
            </Card>
          </>
        ) : (
          <View style={styles.categoriesList}>
            {stats?.categoryStats?.map((category) => (
              <CategoryStatCard key={category.category._id} category={category} />
            ))}
            {(!stats?.categoryStats || stats.categoryStats.length === 0) && (
              <Text variant="bodyLarge" style={styles.emptyText}>
                No category statistics yet
              </Text>
            )}
          </View>
        )}
      </View>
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
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontWeight: 'bold',
    color: '#1F2937',
  },
  content: {
    padding: 20,
  },
  segmented: {
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    elevation: 2,
  },
  statContent: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statLabel: {
    color: '#6B7280',
    marginTop: 4,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    marginTop: 8,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  infoText: {
    marginLeft: 16,
  },
  infoLabel: {
    color: '#6B7280',
  },
  infoValue: {
    fontWeight: 'bold',
    color: '#1F2937',
  },
  categoriesList: {
    gap: 16,
  },
  categoryCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
    elevation: 2,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryName: {
    fontWeight: 'bold',
    color: '#1F2937',
  },
  categoryScore: {
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  categoryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  categoryStat: {
    alignItems: 'center',
  },
  categoryStatLabel: {
    color: '#6B7280',
  },
  categoryStatValue: {
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 4,
  },
  emptyText: {
    textAlign: 'center',
    color: '#6B7280',
    marginTop: 40,
  },
});

export default StatsScreen;
