import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, Button, Alert, FlatList, TextInput} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTasks } from '../../context/TaskContext';
import Seperator from '../../components/seperator';
import TaskItem from '../../components/TaskItem';

export default function App() {
  const { tasks, toggleTask } = useTasks();

  const lagTest = () => {
    Alert.alert('not lagging')
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Daily Todo</Text>
      <Seperator />
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskItem task={item} onToggle={() => toggleTask(item.id)}/>
        )}
      />
      <Button onPress={lagTest} title="Press for lag"/>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    // alignItems: 'center',
    // justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'left',
    paddingLeft: 10,
  },
  message: {
    textAlign: 'center',
  },
});
