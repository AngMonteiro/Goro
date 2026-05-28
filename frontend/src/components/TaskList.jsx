import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import TaskForm from './TaskForm';

export default function TaskList({ triggerRefresh, refreshSignal }) {
  const { token } = useAuth();
  const { showToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isEditing, setIsEditing] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Filtro padrão 'all' para que tarefas concluídas não sumam da lista
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterCompleted, setFilterCompleted] = useState('all');

  const fetchTasksAndCategories = async () => {
    try {
      setLoading(true);

      const [tasksRes, catsRes] = await Promise.all([
        fetch('http://127.0.0.1:5000/api/tasks', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('http://127.0.0.1:5000/api/categories', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (!tasksRes.ok || !catsRes.ok) throw new Error('Erro ao carregar dados.');

      const tasksData = await tasksRes.json();
      const catsData = await catsRes.json();

      setTasks(tasksData);
      setCategories(catsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchTasksAndCategories();
    }
  }, [token, refreshSignal]);

  const handleToggleComplete = async (task) => {
    const willComplete = !task.completed;

    // Atualização otimista: muda estado local imediatamente
    setTasks(prev =>
      prev.map(t => t.id === task.id ? { ...t, completed: willComplete ? 1 : 0 } : t)
    );

    try {
      const res = await fetch(`http://127.0.0.1:5000/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ completed: willComplete })
      });

      if (!res.ok) throw new Error('Não foi possível atualizar o status.');

      showToast(
        willComplete ? `✅ "${task.title}" marcada como concluída!` : `↩️ "${task.title}" reaberta.`,
        willComplete ? 'success' : 'info'
      );
      triggerRefresh();
    } catch (err) {
      // Reverter atualização otimista em caso de erro
      setTasks(prev =>
        prev.map(t => t.id === task.id ? { ...t, completed: task.completed } : t)
      );
      showToast(err.message, 'error');
    }
  };

  const handleDeleteClick = (task) => {
    // Confirmar via estado em vez de window.confirm()
    setDeletingId(task.id);
  };

  const handleDeleteConfirm = async (taskId) => {
    try {
      const res = await fetch(`http://127.0.0.1:5000/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Erro ao excluir tarefa.');

      setTasks(prev => prev.filter(t => t.id !== taskId));
      setDeletingId(null);
      showToast('🗑️ Tarefa excluída com sucesso.', 'info');
      triggerRefresh();
    } catch (err) {
      setDeletingId(null);
      showToast(err.message, 'error');
    }
  };

  const handleEditClick = (task) => {
    setCurrentTask(task);
    setIsEditing(true);
  };

  const handleCreateClick = () => {
    setCurrentTask(null);
    setIsEditing(true);
  };

  const handleFormSave = (isEdit) => {
    setIsEditing(false);
    setCurrentTask(null);
    fetchTasksAndCategories();
    triggerRefresh();
    showToast(isEdit ? '✏️ Tarefa atualizada!' : '🎉 Tarefa criada com sucesso!', 'success');
  };

  // Lógica de filtros
  const filteredTasks = tasks.filter(task => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      (task.description && task.description.toLowerCase().includes(search.toLowerCase())) ||
      (task.tags && task.tags.some(t => t.name.toLowerCase().includes(search.toLowerCase())));

    const matchesCategory = filterCategory ? task.category_id === filterCategory : true;
    const matchesPriority = filterPriority ? task.priority === filterPriority : true;

    let matchesCompleted = true;
    if (filterCompleted === 'pending') matchesCompleted = !task.completed;
    else if (filterCompleted === 'completed') matchesCompleted = !!task.completed;

    return matchesSearch && matchesCategory && matchesPriority && matchesCompleted;
  });

  if (isEditing) {
    return (
      <TaskForm
        taskToEdit={currentTask}
        onSave={handleFormSave}
        onCancel={() => setIsEditing(false)}
      />
    );
  }

  return (
    <div className="task-list-view">
      <header className="dashboard-header">
        <div>
          <h1>Minhas Tarefas</h1>
          <p className="subtitle">Gerencie, filtre e conclua suas tarefas diárias</p>
        </div>
        <button className="btn btn-primary" onClick={handleCreateClick}>
          <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nova Tarefa
        </button>
      </header>

      {/* Filtros */}
      <section className="glass-card filters-section">
        <div className="filter-item search-bar">
          <input
            type="text"
            className="input-control"
            placeholder="Pesquisar por título, descrição ou tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="filters-row">
          <div className="filter-select">
            <label className="form-label">Status</label>
            <select className="input-control" value={filterCompleted} onChange={(e) => setFilterCompleted(e.target.value)}>
              <option value="all">Todas</option>
              <option value="pending">Pendentes</option>
              <option value="completed">Concluídas</option>
            </select>
          </div>

          <div className="filter-select">
            <label className="form-label">Categoria</label>
            <select className="input-control" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
              <option value="">Todas</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="filter-select">
            <label className="form-label">Prioridade</label>
            <select className="input-control" value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
              <option value="">Todas</option>
              <option value="low">Baixa</option>
              <option value="medium">Média</option>
              <option value="high">Urgente</option>
            </select>
          </div>
        </div>
      </section>

      {/* Lista de Tarefas */}
      {loading ? (
        <div className="dashboard-loading">Buscando tarefas...</div>
      ) : error ? (
        <div className="dashboard-error">Erro: {error}</div>
      ) : filteredTasks.length === 0 ? (
        <div className="glass-card empty-tasks-state">
          <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7C5.89543 5 5 5.89543 5 7V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V7C19 5.89543 18.1046 5 17 5H15M9 5C9 6.10457 9.89543 7 11 7H13C14.1046 7 15 6.10457 15 5M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5"/>
          </svg>
          <p>Nenhuma tarefa encontrada com os filtros selecionados.</p>
          <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={handleCreateClick}>
            Criar primeira tarefa
          </button>
        </div>
      ) : (
        <div className="tasks-grid-list">
          {filteredTasks.map(task => {
            const isOverdue = task.due_date && new Date(task.due_date) < new Date() && !task.completed;
            const isConfirmingDelete = deletingId === task.id;

            return (
              <div key={task.id} className={`glass-card task-item-card ${task.completed ? 'task-completed' : ''}`}>
                <div className="task-item-header">
                  <div className="checkbox-wrapper">
                    <input
                      type="checkbox"
                      className="task-checkbox"
                      id={`task-check-${task.id}`}
                      checked={!!task.completed}
                      onChange={() => handleToggleComplete(task)}
                    />
                    <label htmlFor={`task-check-${task.id}`} className="task-title">
                      {task.title}
                    </label>
                  </div>
                  <div className="task-actions">
                    {!task.completed && (
                      <button className="btn-icon" onClick={() => handleEditClick(task)} title="Editar">
                        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                        </svg>
                      </button>
                    )}
                    <button className="btn-icon btn-icon-danger" onClick={() => handleDeleteClick(task)} title="Excluir">
                      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Modal de confirmação de exclusão embutido no card */}
                {isConfirmingDelete && (
                  <div className="delete-confirm-inline">
                    <p>Excluir esta tarefa? Esta ação não pode ser desfeita.</p>
                    <div className="delete-confirm-actions">
                      <button className="btn btn-secondary" onClick={() => setDeletingId(null)}>Cancelar</button>
                      <button className="btn btn-danger" onClick={() => handleDeleteConfirm(task.id)}>Excluir</button>
                    </div>
                  </div>
                )}

                {task.description && !isConfirmingDelete && (
                  <p className="task-description">{task.description}</p>
                )}

                <div className="task-item-footer">
                  <div className="task-meta-details">
                    {task.category_name && (
                      <span
                        className="badge"
                        style={{
                          backgroundColor: `${task.category_color}22`,
                          color: task.category_color,
                          border: `1px solid ${task.category_color}44`
                        }}
                      >
                        {task.category_name}
                      </span>
                    )}

                    <span className={`badge badge-priority-${task.priority}`}>
                      {task.priority === 'high' ? 'Urgente' : task.priority === 'medium' ? 'Média' : 'Baixa'}
                    </span>

                    {task.due_date && (
                      <span className={`task-date ${isOverdue ? 'date-overdue' : ''}`}>
                        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ marginRight: '4px', verticalAlign: 'middle' }}>
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                        </svg>
                        {new Date(task.due_date).toLocaleDateString('pt-BR')}
                        {isOverdue && ' ⚠️ Atrasada'}
                      </span>
                    )}
                  </div>

                  {task.tags && task.tags.length > 0 && (
                    <div className="task-item-tags">
                      {task.tags.map(t => (
                        <span key={t.id} className="task-tag-label">#{t.name}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
