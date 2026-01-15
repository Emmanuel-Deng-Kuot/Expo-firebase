import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, FlatList, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../contexts/AuthContext";
import { Expense, Task } from "../types/Note";
import * as authService from "./services/authService";
import * as taskService from "./services/noteService";

type Tab = 'tasks' | 'expenses';

export default function Index() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  // Tab state
  const [activeTab, setActiveTab] = useState<Tab>('tasks');
  
  // Task states
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskModalVisible, setTaskModalVisible] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskPriority, setTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [taskDueDate, setTaskDueDate] = useState("");
  
  // Expense states
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [expenseModalVisible, setExpenseModalVisible] = useState(false);
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("Food");
  const [expenseDescription, setExpenseDescription] = useState("");
  const [expenseDate, setExpenseDate] = useState("");
  
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/Auth-screen/Login");
    }
  }, [user, authLoading]);

  useEffect(() => {
    if (user) {
      fetchTasks();
      fetchExpenses();
    }
  }, [user]);

  // Task functions
  const fetchTasks = async () => {
    try {
      const data = await taskService.fetchTasks();
      setTasks(data);
    } catch (error: any) {
      console.error("Error fetching tasks:", error);
      Alert.alert("Error", "Failed to fetch tasks");
    }
  };

  const addTask = async () => {
    if (!taskTitle.trim()) {
      Alert.alert("Error", "Please enter a task title");
      return;
    }
    setLoading(true);
    try {
      await taskService.addTask({
        title: taskTitle.trim(),
        description: taskDescription.trim(),
        completed: false,
        priority: taskPriority,
        dueDate: taskDueDate || new Date().toISOString().split('T')[0],
      });
      setTaskTitle("");
      setTaskDescription("");
      setTaskPriority('medium');
      setTaskDueDate("");
      setTaskModalVisible(false);
      fetchTasks();
    } catch (error: any) {
      Alert.alert("Error", "Failed to add task");
    } finally {
      setLoading(false);
    }
  };

  const toggleTaskCompletion = async (task: Task) => {
    try {
      await taskService.updateTask(task.id, { completed: !task.completed });
      fetchTasks();
    } catch (error: any) {
      Alert.alert("Error", "Failed to update task");
    }
  };

  const deleteTask = async (id: string) => {
    Alert.alert(
      "Delete Task",
      "Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await taskService.deleteTask(id);
              fetchTasks();
            } catch (error: any) {
              Alert.alert("Error", "Failed to delete task");
            }
          },
        },
      ]
    );
  };

  // Expense functions
  const fetchExpenses = async () => {
    try {
      const data = await taskService.fetchExpenses();
      setExpenses(data);
    } catch (error: any) {
      console.error("Error fetching expenses:", error);
      Alert.alert("Error", "Failed to fetch expenses");
    }
  };

  const addExpense = async () => {
    if (!expenseAmount || parseFloat(expenseAmount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }
    setLoading(true);
    try {
      await taskService.addExpense({
        amount: parseFloat(expenseAmount),
        category: expenseCategory,
        description: expenseDescription.trim(),
        date: expenseDate || new Date().toISOString().split('T')[0],
      });
      setExpenseAmount("");
      setExpenseCategory("Food");
      setExpenseDescription("");
      setExpenseDate("");
      setExpenseModalVisible(false);
      fetchExpenses();
    } catch (error: any) {
      Alert.alert("Error", "Failed to add expense");
    } finally {
      setLoading(false);
    }
  };

  const deleteExpense = async (id: string) => {
    Alert.alert(
      "Delete Expense",
      "Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await taskService.deleteExpense(id);
              fetchExpenses();
            } catch (error: any) {
              Alert.alert("Error", "Failed to delete expense");
            }
          },
        },
      ]
    );
  };

  const getTotalExpenses = () => {
    return expenses.reduce((sum, exp) => sum + exp.amount, 0).toFixed(2);
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            await authService.signOut();
            router.replace("/Auth-screen/Login");
          },
        },
      ]
    );
  };

  if (authLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!user) {
    return null;
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ff3b30';
      case 'medium': return '#ff9500';
      case 'low': return '#34c759';
      default: return '#999';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>ProTracker</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'tasks' && styles.activeTab]}
          onPress={() => setActiveTab('tasks')}
        >
          <Text style={[styles.tabText, activeTab === 'tasks' && styles.activeTabText]}>
            📋 Tasks
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'expenses' && styles.activeTab]}
          onPress={() => setActiveTab('expenses')}
        >
          <Text style={[styles.tabText, activeTab === 'expenses' && styles.activeTabText]}>
            💰 Expenses
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tasks View */}
      {activeTab === 'tasks' && (
        <>
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{tasks.length}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statNumber, { color: '#34c759' }]}>
                {tasks.filter(t => t.completed).length}
              </Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statNumber, { color: '#ff3b30' }]}>
                {tasks.filter(t => !t.completed && t.priority === 'high').length}
              </Text>
              <Text style={styles.statLabel}>Urgent</Text>
            </View>
          </View>

          <FlatList
            data={tasks}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No tasks yet</Text>
                <Text style={styles.emptySubtext}>Create your first task</Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={styles.taskCard}>
                <TouchableOpacity 
                  style={styles.checkbox}
                  onPress={() => toggleTaskCompletion(item)}
                >
                  <View style={[
                    styles.checkboxInner,
                    item.completed && styles.checkboxChecked
                  ]}>
                    {item.completed && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                </TouchableOpacity>
                <View style={styles.taskContent}>
                  <Text style={[
                    styles.taskTitle,
                    item.completed && styles.completedText
                  ]}>
                    {item.title}
                  </Text>
                  {item.description ? (
                    <Text style={styles.taskDescription}>{item.description}</Text>
                  ) : null}
                  <View style={styles.taskMeta}>
                    <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) }]}>
                      <Text style={styles.priorityText}>{item.priority}</Text>
                    </View>
                    <Text style={styles.dueDate}>📅 {item.dueDate}</Text>
                  </View>
                </View>
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => deleteTask(item.id)}
                >
                  <Text style={styles.deleteButtonText}>✕</Text>
                </TouchableOpacity>
              </View>
            )}
          />

          <TouchableOpacity 
            style={styles.fab}
            onPress={() => setTaskModalVisible(true)}
          >
            <Text style={styles.fabText}>+</Text>
          </TouchableOpacity>

          {/* Add Task Modal */}
          <Modal
            visible={taskModalVisible}
            animationType="slide"
            transparent={true}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>New Task</Text>
                
                <TextInput
                  style={styles.modalInput}
                  placeholder="Task title"
                  value={taskTitle}
                  onChangeText={setTaskTitle}
                />
                
                <TextInput
                  style={[styles.modalInput, styles.textArea]}
                  placeholder="Description (optional)"
                  value={taskDescription}
                  onChangeText={setTaskDescription}
                  multiline
                />
                
                <TextInput
                  style={styles.modalInput}
                  placeholder="Due date (YYYY-MM-DD)"
                  value={taskDueDate}
                  onChangeText={setTaskDueDate}
                />
                
                <Text style={styles.label}>Priority:</Text>
                <View style={styles.priorityContainer}>
                  {(['low', 'medium', 'high'] as const).map((p) => (
                    <TouchableOpacity
                      key={p}
                      style={[
                        styles.priorityButton,
                        taskPriority === p && { backgroundColor: getPriorityColor(p) }
                      ]}
                      onPress={() => setTaskPriority(p)}
                    >
                      <Text style={[
                        styles.priorityButtonText,
                        taskPriority === p && { color: '#fff' }
                      ]}>
                        {p}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                <View style={styles.modalButtons}>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={() => setTaskModalVisible(false)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.saveButton]}
                    onPress={addTask}
                    disabled={loading}
                  >
                    <Text style={styles.saveButtonText}>
                      {loading ? "Adding..." : "Add Task"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </>
      )}

      {/* Expenses View */}
      {activeTab === 'expenses' && (
        <>
          <View style={styles.expenseSummary}>
            <Text style={styles.expenseSummaryLabel}>Total Expenses</Text>
            <Text style={styles.expenseSummaryAmount}>${getTotalExpenses()}</Text>
          </View>

          <FlatList
            data={expenses}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No expenses yet</Text>
                <Text style={styles.emptySubtext}>Track your spending</Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={styles.expenseCard}>
                <View style={styles.expenseLeft}>
                  <Text style={styles.expenseCategory}>{item.category}</Text>
                  {item.description ? (
                    <Text style={styles.expenseDescription}>{item.description}</Text>
                  ) : null}
                  <Text style={styles.expenseDate}>📅 {item.date}</Text>
                </View>
                <View style={styles.expenseRight}>
                  <Text style={styles.expenseAmount}>${item.amount.toFixed(2)}</Text>
                  <TouchableOpacity 
                    style={styles.deleteButton}
                    onPress={() => deleteExpense(item.id)}
                  >
                    <Text style={styles.deleteButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />

          <TouchableOpacity 
            style={styles.fab}
            onPress={() => setExpenseModalVisible(true)}
          >
            <Text style={styles.fabText}>+</Text>
          </TouchableOpacity>

          {/* Add Expense Modal */}
          <Modal
            visible={expenseModalVisible}
            animationType="slide"
            transparent={true}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>New Expense</Text>
                
                <TextInput
                  style={styles.modalInput}
                  placeholder="Amount"
                  value={expenseAmount}
                  onChangeText={setExpenseAmount}
                  keyboardType="decimal-pad"
                />
                
                <Text style={styles.label}>Category:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
                  {['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Health', 'Other'].map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoryButton,
                        expenseCategory === cat && styles.categoryButtonActive
                      ]}
                      onPress={() => setExpenseCategory(cat)}
                    >
                      <Text style={[
                        styles.categoryButtonText,
                        expenseCategory === cat && styles.categoryButtonTextActive
                      ]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                
                <TextInput
                  style={[styles.modalInput, styles.textArea]}
                  placeholder="Description (optional)"
                  value={expenseDescription}
                  onChangeText={setExpenseDescription}
                  multiline
                />
                
                <TextInput
                  style={styles.modalInput}
                  placeholder="Date (YYYY-MM-DD)"
                  value={expenseDate}
                  onChangeText={setExpenseDate}
                />
                
                <View style={styles.modalButtons}>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={() => setExpenseModalVisible(false)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.saveButton]}
                    onPress={addExpense}
                    disabled={loading}
                  >
                    <Text style={styles.saveButtonText}>
                      {loading ? "Adding..." : "Add Expense"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#007AFF",
  },
  logoutButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#ff3b30",
    borderRadius: 8,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: "#007AFF",
  },
  tabText: {
    fontSize: 16,
    color: "#999",
    fontWeight: "500",
  },
  activeTabText: {
    color: "#007AFF",
    fontWeight: "700",
  },
  statsContainer: {
    flexDirection: "row",
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#007AFF",
  },
  statLabel: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  expenseSummary: {
    backgroundColor: "#007AFF",
    padding: 24,
    margin: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  expenseSummaryLabel: {
    fontSize: 14,
    color: "#fff",
    opacity: 0.8,
  },
  expenseSummaryAmount: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 8,
  },
  listContainer: {
    padding: 16,
  },
  taskCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  checkbox: {
    marginRight: 12,
    marginTop: 2,
  },
  checkboxInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: "#007AFF",
  },
  checkmark: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  completedText: {
    textDecorationLine: "line-through",
    color: "#999",
  },
  taskDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  taskMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priorityText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  dueDate: {
    fontSize: 12,
    color: "#999",
  },
  expenseCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  expenseLeft: {
    flex: 1,
  },
  expenseCategory: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  expenseDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  expenseDate: {
    fontSize: 12,
    color: "#999",
  },
  expenseRight: {
    alignItems: "flex-end",
    gap: 8,
  },
  expenseAmount: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#007AFF",
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#ff3b30",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "300",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    width: "90%",
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#333",
  },
  modalInput: {
    backgroundColor: "#f8f8f8",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  priorityContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
  },
  priorityButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
    textTransform: "capitalize",
  },
  categoryScroll: {
    marginBottom: 16,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    marginRight: 8,
  },
  categoryButtonActive: {
    backgroundColor: "#007AFF",
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  categoryButtonTextActive: {
    color: "#fff",
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#f0f0f0",
  },
  cancelButtonText: {
    color: "#666",
    fontWeight: "600",
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: "#007AFF",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 20,
    color: "#999",
    fontWeight: "600",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#ccc",
    marginTop: 8,
  },
});
