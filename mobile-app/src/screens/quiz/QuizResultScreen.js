import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, Card } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const QuizResultScreen = ({ route, navigation }) => {
  const { result, category } = route.params;

  const getPerformanceMessage = () => {
    const percentage = result.percentage;
    if (percentage >= 80) return { message: 'Excellent! 🎉', color: '#10B981' };
    if (percentage >= 60) return { message: 'Good Job! 👍', color: '#3B82F6' };
    if (percentage >= 40) return { message: 'Keep Practicing! 💪', color: '#F59E0B' };
    return { message: 'Try Again! 📚', color: '#EF4444' };
  };

  const performance = getPerformanceMessage();

  const StatItem = ({ icon, label, value, color }) => (
    <View style={styles.statItem}>
      <Icon name={icon} size={32} color={color} />
      <Text variant="headlineMedium" style={[styles.statValue, { color }]}>
        {value}
      </Text>
      <Text variant="bodyMedium" style={styles.statLabel}>
        {label}
      </Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={[styles.header, { backgroundColor: performance.color }]}>
        <Icon name="trophy" size={64} color="#FFFFFF" />
        <Text variant="headlineLarge" style={styles.headerTitle}>
          {performance.message}
        </Text>
        <Text variant="displayLarge" style={styles.percentage}>
          {result.percentage.toFixed(0)}%
        </Text>
      </View>

      <View style={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.cardTitle}>
              {category.name}
            </Text>
            <View style={styles.statsGrid}>
              <StatItem
                icon="check-circle"
                label="Correct"
                value={result.correctAnswers}
                color="#10B981"
              />
              <StatItem
                icon="close-circle"
                label="Wrong"
                value={result.wrongAnswers}
                color="#EF4444"
              />
              <StatItem
                icon="file-question"
                label="Total"
                value={result.totalQuestions}
                color="#3B82F6"
              />
              <StatItem
                icon="clock"
                label="Time"
                value={`${Math.floor(result.timeSpent / 60)}m`}
                color="#F59E0B"
              />
            </View>
          </Card.Content>
        </Card>

        <View style={styles.actions}>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('Quiz', { category })}
            style={styles.button}
            contentStyle={styles.buttonContent}
          >
            Retry Quiz
          </Button>
          <Button
            mode="outlined"
            onPress={() => navigation.navigate('MainTabs')}
            style={styles.button}
            contentStyle={styles.buttonContent}
          >
            Back to Home
          </Button>
          <Button
            mode="text"
            onPress={() => navigation.navigate('Stats')}
            style={styles.button}
          >
            View All Stats
          </Button>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    padding: 40,
    paddingTop: 80,
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 16,
  },
  percentage: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 8,
  },
  content: {
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginBottom: 24,
    elevation: 2,
  },
  cardTitle: {
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#1F2937',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  statItem: {
    width: '45%',
    alignItems: 'center',
    marginBottom: 20,
  },
  statValue: {
    fontWeight: 'bold',
    marginTop: 8,
  },
  statLabel: {
    color: '#6B7280',
    marginTop: 4,
  },
  actions: {
    gap: 12,
  },
  button: {
    marginBottom: 12,
  },
  buttonContent: {
    paddingVertical: 8,
  },
});

export default QuizResultScreen;
