import React, { useEffect, useState } from 'react';
import { FlatList, Modal, Pressable, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { supabase } from '../../../lib/supabase';

type TodoRow = {
  id: string;
  title: string;
  body: string;
  user_id: string | null;
  created_at: string;
};

export default function TodoScreen() {
  const [rows, setRows] = useState<TodoRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [newTodoBody, setNewTodoBody] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [pageSize] = useState(20);
  const [totalCount, setTotalCount] = useState<number | null>(null);

  async function fetchTotalCount() {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) { setTotalCount(0); return; }
    const { count, error } = await supabase
      .from('table_rls')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);
    if (!error) setTotalCount(count ?? 0);
  }

  async function load(reset = false) {
    setLoading(true);
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) { setRows([]); setLoading(false); return; }

      const currentPage = reset ? 0 : page;
      const from = currentPage * pageSize;
      const to = from + pageSize - 1;
      const { data, error } = await supabase
        .from('table_rls')
        .select('id,title,body,user_id,created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .range(from, to);
      if (!error && data) {
        setRows(reset ? (data as TodoRow[]) : [...rows, ...(data as TodoRow[])]);
        setPage(currentPage + 1);
      }
    } finally {
      setLoading(false);
    }
  }

  async function saveTodo() {
    if (!newTodoTitle.trim()) return;
    
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) { setModalVisible(false); return; }

      let error;
      if (editingId) {
        ({ error } = await supabase
          .from('table_rls')
          .update({ title: newTodoTitle, body: newTodoBody })
          .eq('id', editingId)
          .eq('user_id', user.id));
      } else {
        ({ error } = await supabase
          .from('table_rls')
          .insert({ title: newTodoTitle, body: newTodoBody, user_id: user.id }));
      }

      if (!error) {
        setNewTodoTitle('');
        setNewTodoBody('');
        setEditingId(null);
        setModalVisible(false);
        setPage(0);
        await fetchTotalCount();
        await load(true);
      }
    } catch (err) {
      console.log('Create todo error:', err);
      setModalVisible(false);
    }
  }

  useEffect(() => {
    fetchTotalCount();
    load(true);
  }, []);

  const renderTodoItem = ({ item }: { item: TodoRow }) => (
    <View style={styles.todoItem}>
      <View style={styles.todoContent}>
        <Text style={styles.todoTitle}>{item.title}</Text>
        {!!item.body && <Text style={styles.todoDescription}>{item.body}</Text>}
        <Text style={styles.todoDate}>{new Date(item.created_at).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'short', 
          day: 'numeric' 
        })}</Text>
      </View>
      <View style={styles.todoActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            setEditingId(item.id);
            setNewTodoTitle(item.title);
            setNewTodoBody(item.body ?? '');
            setModalVisible(true);
          }}
        >
          <Text style={styles.editIcon}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;
            const { error } = await supabase
              .from('table_rls')
              .delete()
              .eq('id', item.id)
              .eq('user_id', user.id);
            if (!error) {
              setPage(0);
              await fetchTotalCount();
              await load(true);
            }
          }}
        >
          <Text style={styles.deleteIcon}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Task Summary Section */}
      <View style={styles.summarySection}>
        <View style={styles.summaryLeft}>
          <Text style={styles.summaryText}>My To Do Items</Text>
          <Text style={styles.summarySubtext}>{rows.length} tasks fetched</Text>
          <Text style={styles.summarySubtext}>{(totalCount ?? 0)} rows</Text>
        </View>
        <TouchableOpacity 
          style={styles.newTodoButton} 
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.plusIcon}>+</Text>
          <Text style={styles.newTodoText}>New To Do</Text>
        </TouchableOpacity>
      </View>

      {/* Task List */}
      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => { setPage(0); fetchTotalCount(); load(true); }} />}
        renderItem={renderTodoItem}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (loading) return;
          if (totalCount !== null && rows.length >= totalCount) return;
          load();
        }}
        ListFooterComponent={() => (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No more todos</Text>
          </View>
        )}
      />

      {/* New Todo Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingId ? 'Edit To Do' : 'Create New To Do'}</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </TouchableOpacity>
            </View>

            {/* Form Content Area */}
            <View style={styles.modalContent}>
              <Text style={styles.modalSubtitle}>Fill in the details for your new task.</Text>
              
              <TextInput
                style={styles.titleInput}
                placeholder="Enter task title..."
                value={newTodoTitle}
                onChangeText={setNewTodoTitle}
                multiline={false}
              />
              
              <TextInput
                style={styles.bodyInput}
                placeholder="Write task details here..."
                value={newTodoBody}
                onChangeText={setNewTodoBody}
                multiline={true}
                numberOfLines={6}
                textAlignVertical="top"
              />
            </View>

            {/* Action Buttons */}
            <View style={styles.modalActions}>
              <Pressable style={[styles.createButton, !newTodoTitle.trim() && { opacity: 0.6 }]} disabled={!newTodoTitle.trim()} onPress={saveTodo}>
                <Text style={styles.createButtonText}>{editingId ? 'Save' : 'Create'}</Text>
              </Pressable>
              <Pressable 
                style={styles.cancelButton} 
                onPress={() => { setModalVisible(false); setEditingId(null); }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#ffffff' 
  },
  summarySection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#f8fafc',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  summaryLeft: {
    flex: 1,
  },
  summaryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  summarySubtext: {
    fontSize: 14,
    color: '#6b7280',
  },
  summaryRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  newTodoButton: {
    backgroundColor: '#111827',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    gap: 6,
  },
  plusIcon: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  newTodoText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  todoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 16,
  },
  todoContent: {
    flex: 1,
    marginRight: 12,
  },
  todoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 6,
    lineHeight: 22,
  },
  todoDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
    lineHeight: 20,
  },
  todoDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  todoActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 6,
  },
  editIcon: {
    fontSize: 16,
  },
  deleteIcon: {
    fontSize: 16,
  },
  separator: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginLeft: 0,
  },
  emptyState: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 0,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 20,
    color: '#6b7280',
    fontWeight: '500',
  },
  modalContent: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 20,
    lineHeight: 20,
  },
  titleInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: '#ffffff',
  },
  bodyInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    minHeight: 120,
    backgroundColor: '#ffffff',
  },
  modalActions: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 8,
  },
  createButton: {
    backgroundColor: '#111827',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  cancelButtonText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '500',
  },
});


