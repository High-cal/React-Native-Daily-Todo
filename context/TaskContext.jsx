import { createContext, useContext, useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getToday, getTomorrow } from '../utils/dates';

const TaskContext = createContext(null);
const STORAGE_KEY = 'tasks';
const SIDE_STORAGE_KEY = 'sideTasks';
const LAST_RESET_KEY = 'lastReset';


export function TaskProvider({ children }) {
    const [tasks, setTasks] = useState([]);
    const [sideTasks, setSideTasks] = useState([]);
    const [loaded, setLoaded] = useState(false);

    //Load saved task, when opening app
    useEffect(() => {
        const loadTasks = async () => {
            try {
                const saved = await AsyncStorage.getItem(STORAGE_KEY);
                const sideSaved = await AsyncStorage.getItem(SIDE_STORAGE_KEY);
                const lastReset = await AsyncStorage.getItem(LAST_RESET_KEY);
                const today = getToday();
                
                let loadedTasks = saved !== null ? JSON.parse(saved) : [];
                if (lastReset !== today) {
                    loadedTasks = loadedTasks.map((t) => ({ ...t, done: false}));
                    await AsyncStorage.setItem(LAST_RESET_KEY, today);
                }
                setTasks(loadedTasks);

                //Keeping and deleting side task for today/tomorrow and deleting older side
                const loadedSide = sideSaved !== null ? JSON.parse(sideSaved) : [];
                setSideTasks(loadedSide.filter((t) => t.date >= today));
            } catch (e) {
                console.log('Failed To Load Task', e);    
            } finally {
                setLoaded(true);
            }
        };
        loadTasks();
    }, []);

    //Save Task after editing the task
    useEffect(() => {
        if (!loaded) return;
        const saveTasks = async () => {
            try {
                await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
            } catch (e) {
                console.log('Failed to save tasks', e);
            }
        };
        saveTasks();
    }, [tasks, loaded]);

    //Saving edited side tasks
    useEffect(() => {
        if (!loaded) return;
        const saveSideTasks = async () => {
            try {
                await AsyncStorage.setItem(SIDE_STORAGE_KEY, JSON.stringify(sideTasks));
            } catch (e) {
                console.log('Failed to save side tasks', e);
            }
        }
        saveSideTasks()
    }, [sideTasks, loaded]);

    const addTask = (task) => {
        setTasks((prev) => [
            ...prev,
            {id: Date.now().toString(), text: task, done: false },
            ]);
        };

    const editTask = (id, newTask) => {
        setTasks((prev) => 
        prev.map((t)=> (t.id === id ? {...t, text: newTask} : t))
        );
    };

    const deleteTask = (id) => {
        setTasks((prev) => 
            prev.filter((t) => t.id !== id))
    };

    const toggleTask = (id) => {
        setTasks((prev) =>
            prev.map((t) => (t.id === id ? {...t, done: !t.done } : t))
        );
    };

    const addSideTask = (task, date) => {
        setSideTasks((prev) => [
            ...prev,
            {id: Date.now().toString(), text: task, done: false, date },
            ]);
        };

    const editSideTask = (id, newTask) => {
        setSideTasks((prev) => 
            prev.map((t)=> (t.id === id ? {...t, text: newTask} : t))
        );
    };

    const deleteSideTask = (id) => {
        setSideTasks((prev) => 
            prev.filter((t) => t.id !== id))
    };

    const toggleSideTask = (id) => {
        setSideTasks((prev) =>
            prev.map((t) => (t.id === id ? {...t, done: !t.done } : t))
        );
    };

    //Filtering date change when render
    const todaySideTask = sideTasks.filter((t) => t.date === getToday());
    const tomorrowSideTask = sideTasks.filter((t) => t.date === getTomorrow());

    return (
        <TaskContext.Provider
            value={{ tasks, addTask, editTask, deleteTask, toggleTask, todaySideTask, tomorrowSideTask, addSideTask, editSideTask, deleteSideTask, toggleSideTask, }}>
            {children}
        </TaskContext.Provider>
    );
}

export function useTasks() {
    const ctx = useContext(TaskContext);
    if (!ctx) throw new Error('useTasks must be used inside TaskProvider');
    return ctx;
}