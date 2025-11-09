import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, Card, SegmentedButtons, ActivityIndicator } from 'react-native-paper';
import api from '../../config/api';

const PracticeScreen = ({ navigation }) => {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [questionCount, setQuestionCount] = useState('10');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      if (response.data.success) {
        setCategories(response.data.data);
        if (response.data.data.length > 0) {
          setSelectedCategory(response.data.data[0]._id);
        }
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const startPractice = () => {
    const category = categories.find((c) => c._id === selectedCategory);
    navigation.navigate('Quiz', { category, mode: 'practice', difficulty, limit: parseInt(questionCount) });
  };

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
          Quick Practice
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Customize your practice session
        </Text>
      </View>

      <View style={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Select Category
            </Text>
            <View style={styles.categoryGrid}>
              {categories.map((cat) => (
                <Button
                  key={cat._id}
                  mode={selectedCategory === cat._id ? 'contained' : 'outlined'}
                  onPress={() => setSelectedCategory(cat._id)}
                  style={styles.categoryButton}
                >
                  {cat.name}
                </Button>
              ))}
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Difficulty Level
            </Text>
            <SegmentedButtons
              value={difficulty}
              onValueChange={setDifficulty}
              buttons={[
                { value: 'easy', label: 'Easy' },
                { value: 'medium', label: 'Medium' },
                { value: 'hard', label: 'Hard' },
              ]}
            />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Number of Questions
            </Text>
            <SegmentedButtons
              value={questionCount}
              onValueChange={setQuestionCount}
              buttons={[
                { value: '5', label: '5' },
                { value: '10', label: '10' },
                { value: '20', label: '20' },
              ]}
            />
          </Card.Content>
        </Card>

        <Button
          mode="contained"
          onPress={startPractice}
          style={styles.startButton}
          contentStyle={styles.startButtonContent}
          icon="play"
        >
          Start Practice
        </Button>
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
    marginBottom: 4,
  },
  subtitle: {
    color: '#6B7280',
  },
  content: {
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginBottom: 20,
    elevation: 2,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1F2937',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    marginBottom: 8,
    marginRight: 8,
  },
  startButton: {
    marginTop: 20,
  },
  startButtonContent: {
    paddingVertical: 12,
  },
});

export default PracticeScreen;
