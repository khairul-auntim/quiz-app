import React, { useContext, useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Avatar, Card, List, Button, TextInput, Dialog, Portal } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthContext } from '../../context/AuthContext';

const ProfileScreen = () => {
  const { user, logout, updateProfile } = useContext(AuthContext);
  const [editDialogVisible, setEditDialogVisible] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: logout,
      },
    ]);
  };

  const handleUpdateProfile = async () => {
    setLoading(true);
    const result = await updateProfile({ name, email });
    setLoading(false);

    if (result.success) {
      setEditDialogVisible(false);
      Alert.alert('Success', 'Profile updated successfully');
    } else {
      Alert.alert('Error', result.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Avatar.Text
          size={80}
          label={user?.name?.charAt(0).toUpperCase() || 'U'}
          style={styles.avatar}
        />
        <Text variant="headlineSmall" style={styles.name}>
          {user?.name}
        </Text>
        <Text variant="bodyMedium" style={styles.email}>
          {user?.email}
        </Text>
        <Button
          mode="outlined"
          onPress={() => setEditDialogVisible(true)}
          style={styles.editButton}
          textColor="#FFFFFF"
        >
          Edit Profile
        </Button>
      </View>

      <View style={styles.content}>
        <Card style={styles.card}>
          <List.Section>
            <List.Subheader>Account</List.Subheader>
            <List.Item
              title="Role"
              description={user?.role === 'admin' ? 'Administrator' : 'User'}
              left={(props) => <List.Icon {...props} icon="shield-account" />}
            />
            <List.Item
              title="Member Since"
              description={new Date(user?.createdAt).toLocaleDateString()}
              left={(props) => <List.Icon {...props} icon="calendar" />}
            />
          </List.Section>
        </Card>

        <Card style={styles.card}>
          <List.Section>
            <List.Subheader>Support</List.Subheader>
            <List.Item
              title="Help & FAQ"
              left={(props) => <List.Icon {...props} icon="help-circle" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
            />
            <List.Item
              title="Contact Us"
              left={(props) => <List.Icon {...props} icon="email" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
            />
            <List.Item
              title="Privacy Policy"
              left={(props) => <List.Icon {...props} icon="shield-lock" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
            />
          </List.Section>
        </Card>

        <Button
          mode="contained"
          onPress={handleLogout}
          style={styles.logoutButton}
          buttonColor="#EF4444"
          icon="logout"
        >
          Logout
        </Button>
      </View>

      <Portal>
        <Dialog visible={editDialogVisible} onDismiss={() => setEditDialogVisible(false)}>
          <Dialog.Title>Edit Profile</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Name"
              value={name}
              onChangeText={setName}
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              keyboardType="email-address"
              style={styles.input}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setEditDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleUpdateProfile} loading={loading}>
              Save
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#3B82F6',
    padding: 30,
    paddingTop: 60,
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: '#1D4ED8',
    marginBottom: 16,
  },
  name: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  email: {
    color: '#E0E7FF',
    marginBottom: 16,
  },
  editButton: {
    borderColor: '#FFFFFF',
  },
  content: {
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
    elevation: 2,
  },
  logoutButton: {
    marginTop: 20,
    marginBottom: 40,
  },
  input: {
    marginBottom: 16,
  },
});

export default ProfileScreen;
