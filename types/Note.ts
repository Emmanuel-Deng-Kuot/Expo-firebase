export interface Task {
    id: string;
    title: string;
    description: string;
    completed: boolean;
    priority: 'low' | 'medium' | 'high';
    dueDate: string;
    createdAt: string;
}

export interface Expense {
    id: string;
    amount: number;
    category: string;
    description: string;
    date: string;
    createdAt: string;
}
