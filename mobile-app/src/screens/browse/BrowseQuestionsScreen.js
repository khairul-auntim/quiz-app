import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { Text, Card, Chip, ActivityIndicator, Searchbar, Button, Menu } from 'react-native-paper';
import api from '../../config/api';

const BrowseQuestionsScreen = () => {
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [menuVisible, setMenuVisible] = useState(false);
  const [difficultyMenuVisible, setDifficultyMenuVisible] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [selectedCategory, selectedDifficulty, searchQuery]);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      if (response.data.success) {
        setCategories(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedCategory) params.category = selectedCategory;
      if (selectedDifficulty) params.difficulty = selectedDifficulty;
      if (searchQuery) params.search = searchQuery;
      params.limit = 50;

      const response = await api.get('/questions', { params });
      if (response.data.success) {
        setQuestions(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const QuestionCard = ({ item, index }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <Text variant="bodySmall" style={styles.questionNumber}>
            Question #{index + 1}
          </Text>
          <Chip
            textStyle={styles.difficultyText}
            style={[
              styles.difficultyChip,
              {
                backgroundColor:
                  item.difficulty === 'easy'
                    ? '#ECFDF5'
                    : item.difficulty === 'medium'
                    ? '#FEF3C7'
                    : '#FEF2F2',
              },
            ]}
          >
            {item.difficulty}
          </Chip>
        </View>
        <Text variant="bodyLarge" style={styles.question}>
          {item.question}
        </Text>
        <View style={styles.optionsList}>
          {item.options.map((option, idx) => (
            <View
              key={option._id}
              style={[styles.option, option.isCorrect && styles.correctOption]}
            >
              <Text
                variant="bodyMedium"
                style={[styles.optionText, option.isCorrect && styles.correctText]}
              >
                {String.fromCharCode(65 + idx)}. {option.text}
              </Text>
            </View>
          ))}
        </View>
        {item.explanation && (
          <View style={styles.explanation}>
            <Text variant="bodySmall" style={styles.explanationLabel}>
              Explanation:
            </Text>
            <Text variant="bodyMedium" style={styles.explanationText}>
              {item.explanation}
            </Text>
          </View>
        )}
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          Browse Questions
        </Text>
      </View>

      <View style={styles.filters}>
        <Searchbar
          placeholder="Search questions..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />
        <View style={styles.filterButtons}>
          <Menu
            visible={menuVisible}
            onDismiss={() => setMenuVisible(false)}
            anchor={
              <Button mode="outlined" onPress={() => setMenuVisible(true)} style={styles.filterButton}>
                {selectedCategory
                  ? categories.find((c) => c._id === selectedCategory)?.name
                  : 'All Categories'}
              </Button>
            }
          >
            <Menu.Item onPress={() => { setSelectedCategory(''); setMenuVisible(false); }} title="All Categories" />
            {categories.map((cat) => (
              <Menu.Item
                key={cat._id}
                onPress={() => { setSelectedCategory(cat._id); setMenuVisible(false); }}
                title={cat.name}
              />
            ))}
          </Menu>
          <Menu
            visible={difficultyMenuVisible}
            onDismiss={() => setDifficultyMenuVisible(false)}
            anchor={
              <Button mode="outlined" onPress={() => setDifficultyMenuVisible(true)} style={styles.filterButton}>
                {selectedDifficulty || 'All Levels'}
              </Button>
            }
          >
            <Menu.Item onPress={() => { setSelectedDifficulty(''); setDifficultyMenuVisible(false); }} title="All Levels" />
            <Menu.Item onPress={() => { setSelectedDifficulty('easy'); setDifficultyMenuVisible(false); }} title="Easy" />
            <Menu.Item onPress={() => { setSelectedDifficulty('medium'); setDifficultyMenuVisible(false); }} title="Medium" />
            <Menu.Item onPress={() => { setSelectedDifficulty('hard'); setDifficultyMenuVisible(false); }} title="Hard" />
          </Menu>
        </View>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={questions}
          renderItem={({ item, index }) => <QuestionCard item={item} index={index} />}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text variant="titleMedium" style={styles.emptyText}>
              No questions found
            </Text>
          }
        />
      )}
    </View>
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
  filters: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  searchBar: {
    marginBottom: 12,
  },
  filterButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    flex: 1,
  },
  list: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  questionNumber: {
    color: '#6B7280',
  },
  difficultyChip: {
    height: 24,
  },
  difficultyText: {
    fontSize: 12,
    textTransform: 'capitalize',
  },
  question: {
    color: '#1F2937',
    marginBottom: 16,
    lineHeight: 24,
  },
  optionsList: {
    marginTop: 8,
  },
  option: {
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    marginBottom: 8,
  },
  correctOption: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#10B981',
  },
  optionText: {
    color: '#374151',
  },
  correctText: {
    color: '#047857',
    fontWeight: '600',
  },
  explanation: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
  },
  explanationLabel: {
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  explanationText: {
    color: '#374151',
    lineHeight: 20,
  },
  emptyText: {
    textAlign: 'center',
    color: '#6B7280',
    marginTop: 40,
  },
});

export default BrowseQuestionsScreen;
