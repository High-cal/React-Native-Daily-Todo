import { createContext, useContext, useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage';

const TaskContext = createContext(null);
const STORAGE_KEY = 'tasks';
const LAST_RESET_KEY = 'lastReset';
const getToday = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart (2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}


export function TaskProvider({ children }) {
    const [tasks, setTasks] = useState([]);
    const [loaded, setLoaded] = useState(false);

    //Load saved task, when opening app
    useEffect(() => {
        const loadTasks = async () => {
            try {
                const saved = await AsyncStorage.getItem(STORAGE_KEY);
                const lastReset = await AsyncStorage.getItem(LAST_RESET_KEY);
                const today = getToday();
                
                let loadedTasks = saved !== null ? JSON.parse(saved) : [];
                if (lastReset !== today) {
                    loadedTasks = loadedTasks.map((t) => ({ ...t, done: false}));
                    await AsyncStorage.setItem(LAST_RESET_KEY, today);
                }
                setTasks(loadedTasks);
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

    return (
        <TaskContext.Provider
            value={{ tasks, addTask, editTask, deleteTask, toggleTask }}
        >
            {children}
        </TaskContext.Provider>
    );
}

export function useTasks() {
    const ctx = useContext(TaskContext);
    if (!ctx) throw new Error('useTasks must be used inside TaskProvider');
    return ctx;
}