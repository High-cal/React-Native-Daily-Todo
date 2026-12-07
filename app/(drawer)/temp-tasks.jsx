import { useState } from 'react'
import { View, Text, StyleSheet, TextInput, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useTasks } from '../../context/TaskContext'
import { getToday, getTomorrow } from '../../utils/dates'
import TaskItem from '../../components/TaskItem'
import Separator from '../../components/seperator'

function DaySection({ title, getDate, tasks }) {
  const [text, setText] = useState('');
  const { addSideTask, editSideTask, deleteSideTask } = useTasks();

  const handleSubmit = () => {
    if (text.trim().length === 0) return;
    addSideTask(text.trim(), getDate());
    setText('');
  };

  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      <TextInput
        style={styles.input}
        placeholder='Add a temporary task'
        value={text}
        onChangeText={setText}
        onSubmitEditing={handleSubmit}
        returnKeyType='done'
      />
      {tasks.map((item) =>(
        <TaskItem
          key={item.id}
          task={item}
          onEdit={editSideTask}
          onDelete={deleteSideTask}
        />
      ))}
    </View>
  );
}

export default function TempTasks() {
  const { todaySideTask, tomorrowSideTask } = useTasks();

    return(
        <SafeAreaView style={{ flex:1 }}>
          <ScrollView keyboardShouldPersistTaps='handle'>
            <DaySection title="Today" getDate={getToday} tasks={todaySideTask}/>
            <Separator/>
            <DaySection title="Tomorrow" getDate={getTomorrow} tasks={tomorrowSideTask}/>
            <Separator/>
          </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
  section: {
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'left',
    paddingLeft: 10,
  },
  input: {
    borderColor: '#1A1A1E',
    borderWidth: 2,
    borderStyle: 'solid',
    borderRadius: 3,
    marginBottom: 8,
  },
});