import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, updateDoc, where } from "firebase/firestore";
import { auth, db } from "../../config/firebase";
import { Expense, Task } from "../../types/Note";

// Task Services
export const fetchTasks = async (): Promise<Task[]> => {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const q = query(
        collection(db, "tasks"),
        where("userId", "==", user.uid),
        orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);
    const data: Task[] = snapshot.docs.map(d => ({
        id: d.id,
        title: d.data().title,
        description: d.data().description,
        completed: d.data().completed,
        priority: d.data().priority,
        dueDate: d.data().dueDate,
        createdAt: d.data().createdAt,
    }));
    return data;
};

export const addTask = async (task: Omit<Task, 'id' | 'createdAt'>): Promise<string> => {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const ref = await addDoc(collection(db, "tasks"), {
        ...task,
        userId: user.uid,
        createdAt: new Date().toISOString(),
    });
    return ref.id;
};

export const updateTask = async (id: string, updates: Partial<Task>): Promise<void> => {
    await updateDoc(doc(db, "tasks", id), updates);
};

export const deleteTask = async (id: string): Promise<void> => {
    await deleteDoc(doc(db, "tasks", id));
};

// Expense Services
export const fetchExpenses = async (): Promise<Expense[]> => {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const q = query(
        collection(db, "expenses"),
        where("userId", "==", user.uid),
        orderBy("date", "desc")
    );
    const snapshot = await getDocs(q);
    const data: Expense[] = snapshot.docs.map(d => ({
        id: d.id,
        amount: d.data().amount,
        category: d.data().category,
        description: d.data().description,
        date: d.data().date,
        createdAt: d.data().createdAt,
    }));
    return data;
};

export const addExpense = async (expense: Omit<Expense, 'id' | 'createdAt'>): Promise<string> => {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const ref = await addDoc(collection(db, "expenses"), {
        ...expense,
        userId: user.uid,
        createdAt: new Date().toISOString(),
    });
    return ref.id;
};

export const deleteExpense = async (id: string): Promise<void> => {
    await deleteDoc(doc(db, "expenses", id));
};
