import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Button, Card, RadioButton, ProgressBar, ActivityIndicator } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import api from '../../config/api';

const QuizScreen = ({ route, navigation }) => {
  const { category } = route.params;
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [correctOption, setCorrectOption] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());

  useEffect(() => {
    startQuizSession();
  }, []);

  const startQuizSession = async () => {
    try {
      // Fetch random questions
      const questionsResponse = await api.get('/questions/random', {
        params: {
          category: category._id,
          limit: 10,
        },
      });

      if (questionsResponse.data.success) {
        const fetchedQuestions = questionsResponse.data.data;
        setQuestions(fetchedQuestions);

        // Start progress session
        const progressResponse = await api.post('/progress/start', {
          category: category._id,
          mode: 'quiz',
          questionIds: fetchedQuestions.map((q) => q._id),
        });

        if (progressResponse.data.success) {
          setSessionId(progressResponse.data.data._id);
        }
      }
    } catch (error) {
      console.error('Error starting quiz:', error);
      Alert.alert('Error', 'Failed to start quiz. Please try again.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (optionId) => {
    if (!answered) {
      setSelectedOption(optionId);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!selectedOption) {
      Alert.alert('Warning', 'Please select an answer');
      return;
    }

    setSubmitting(true);
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);

    try {
      const response = await api.post(`/progress/${sessionId}/answer`, {
        questionId: questions[currentIndex]._id,
        selectedOption,
        timeSpent,
      });

      if (response.data.success) {
        setIsCorrect(response.data.data.isCorrect);
        setCorrectOption(response.data.data.correctOption);
        setScore(response.data.data.currentScore);
        setAnswered(true);
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      Alert.alert('Error', 'Failed to submit answer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setAnswered(false);
      setIsCorrect(false);
      setCorrectOption(null);
      setStartTime(Date.now());
    } else {
      completeQuiz();
    }
  };

  const completeQuiz = async () => {
    try {
      const response = await api.put(`/progress/${sessionId}/complete`);

      if (response.data.success) {
        navigation.replace('QuizResult', {
          result: response.data.data,
          category,
        });
      }
    } catch (error) {
      console.error('Error completing quiz:', error);
      Alert.alert('Error', 'Failed to complete quiz.');
    }
  };

  const handleQuit = () => {
    Alert.alert(
      'Quit Quiz',
      'Are you sure you want to quit? Your progress will be saved.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Quit',
          style: 'destructive',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Preparing your quiz...</Text>
      </View>
    );
  }

  if (questions.length === 0) {
    return (
      <View style={styles.centered}>
        <Icon name="alert-circle" size={64} color="#6B7280" />
        <Text variant="titleLarge" style={styles.emptyText}>
          No questions available
        </Text>
        <Button mode="contained" onPress={() => navigation.goBack()} style={styles.backButton}>
          Go Back
        </Button>
      </View>
    );
  }

  const currentQuestion = questions[currentIndex];
  const progress = (currentIndex + 1) / questions.length;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Button mode="text" onPress={handleQuit} textColor="#FFFFFF">
            Quit
          </Button>
          <Text variant="titleMedium" style={styles.headerTitle}>
            Question {currentIndex + 1}/{questions.length}
          </Text>
          <Text variant="titleMedium" style={styles.score}>
            Score: {score}
          </Text>
        </View>
        <ProgressBar progress={progress} color="#10B981" style={styles.progressBar} />
      </View>

      <ScrollView style={styles.content}>
        {/* Question */}
        <Card style={styles.questionCard}>
          <Card.Content>
            <View style={styles.difficultyBadge}>
              <Text
                style={[
                  styles.difficultyText,
                  {
                    color:
                      currentQuestion.difficulty === 'easy'
                        ? '#10B981'
                        : currentQuestion.difficulty === 'medium'
                        ? '#F59E0B'
                        : '#EF4444',
                  },
                ]}
              >
                {currentQuestion.difficulty.toUpperCase()}
              </Text>
            </View>
            <Text variant="titleLarge" style={styles.question}>
              {currentQuestion.question}
            </Text>
          </Card.Content>
        </Card>

        {/* Options */}
        <View style={styles.optionsContainer}>
          {currentQuestion.options.map((option) => {
            const isSelected = selectedOption === option._id;
            const showCorrect = answered && option._id === correctOption;
            const showWrong = answered && isSelected && !isCorrect;

            return (
              <TouchableOpacity
                key={option._id}
                onPress={() => handleSelectOption(option._id)}
                disabled={answered}
              >
                <Card
                  style={[
                    styles.optionCard,
                    isSelected && !answered && styles.selectedOption,
                    showCorrect && styles.correctOption,
                    showWrong && styles.wrongOption,
                  ]}
                >
                  <Card.Content style={styles.optionContent}>
                    <RadioButton
                      value={option._id}
                      status={isSelected ? 'checked' : 'unchecked'}
                      color={showCorrect ? '#10B981' : showWrong ? '#EF4444' : '#3B82F6'}
                      disabled={answered}
                    />
                    <Text variant="bodyLarge" style={styles.optionText}>
                      {option.text}
                    </Text>
                    {showCorrect && <Icon name="check-circle" size={24} color="#10B981" />}
                    {showWrong && <Icon name="close-circle" size={24} color="#EF4444" />}
                  </Card.Content>
                </Card>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Explanation */}
        {answered && currentQuestion.explanation && (
          <Card style={styles.explanationCard}>
            <Card.Content>
              <View style={styles.explanationHeader}>
                <Icon name="information" size={24} color="#3B82F6" />
                <Text variant="titleMedium" style={styles.explanationTitle}>
                  Explanation
                </Text>
              </View>
              <Text variant="bodyMedium" style={styles.explanationText}>
                {currentQuestion.explanation}
              </Text>
            </Card.Content>
          </Card>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        {!answered ? (
          <Button
            mode="contained"
            onPress={handleSubmitAnswer}
            disabled={!selectedOption || submitting}
            loading={submitting}
            style={styles.button}
            contentStyle={styles.buttonContent}
          >
            Submit Answer
          </Button>
        ) : (
          <Button
            mode="contained"
            onPress={handleNext}
            style={styles.button}
            contentStyle={styles.buttonContent}
          >
            {currentIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
          </Button>
        )}
      </View>
    </View>
  );
};

const TouchableOpacity = ({ children, ...props }) => {
  const { TouchableOpacity: RNTouchableOpacity } = require('react-native');
  return <RNTouchableOpacity {...props}>{children}</RNTouchableOpacity>;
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
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    color: '#6B7280',
  },
  emptyText: {
    marginTop: 16,
    marginBottom: 24,
    color: '#6B7280',
  },
  backButton: {
    marginTop: 16,
  },
  header: {
    backgroundColor: '#3B82F6',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  score: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  questionCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 20,
    elevation: 2,
  },
  difficultyBadge: {
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  question: {
    color: '#1F2937',
    lineHeight: 32,
  },
  optionsContainer: {
    marginBottom: 20,
  },
  optionCard: {
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
    elevation: 1,
  },
  selectedOption: {
    borderWidth: 2,
    borderColor: '#3B82F6',
  },
  correctOption: {
    borderWidth: 2,
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
  },
  wrongOption: {
    borderWidth: 2,
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionText: {
    flex: 1,
    marginLeft: 8,
    color: '#1F2937',
  },
  explanationCard: {
    backgroundColor: '#EFF6FF',
    marginBottom: 20,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  explanationTitle: {
    marginLeft: 8,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  explanationText: {
    color: '#374151',
    lineHeight: 22,
  },
  footer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  button: {
    borderRadius: 8,
  },
  buttonContent: {
    paddingVertical: 8,
  },
});

export default QuizScreen;
