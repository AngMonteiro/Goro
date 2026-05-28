import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function TaskForm({ taskToEdit, onSave, onCancel }) {
  const { token } = useAuth();
  const { showToast } = useToast();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('medium');
  const [categoryId, setCategoryId] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  
  const [categories, setCategories] = useState([]);
  const [showNewCatInput, setShowNewCatInput] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#3b82f6');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load categories
    const fetchCategories = async () => {
      try {
        const res = await fetch('http://127.0.0.1:5000/api/categories', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
        }
      } catch (err) {
        console.error('Erro ao carregar categorias:', err);
      }
    };

    fetchCategories();

    // Populate editing fields if applicable
    if (taskToEdit) {
      setTitle(taskToEdit.title || '');
      setDescription(taskToEdit.description || '');
      setDueDate(taskToEdit.due_date ? taskToEdit.due_date.substring(0, 10) : '');
      setPriority(taskToEdit.priority || 'medium');
      setCategoryId(taskToEdit.category_id || '');
      setTags(taskToEdit.tags ? taskToEdit.tags.map(t => t.name) : []);
    }
  }, [taskToEdit, token]);

  const handleAddTag = (e) => {
    e.preventDefault();
    const cleanTag = tagInput.trim().toLowerCase();
    if (cleanTag && !tags.includes(cleanTag)) {
      setTags([...tags, cleanTag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (indexToRemove) => {
    setTags(tags.filter((_, idx) => idx !== indexToRemove));
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    try {
      const res = await fetch('http://127.0.0.1:5000/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: newCatName.trim(), color: newCatColor })
      });

      if (!res.ok) throw new Error('Erro ao criar categoria.');

      const createdCat = await res.json();
      setCategories([...categories, createdCat]);
      setCategoryId(createdCat.id);
      setNewCatName('');
      setShowNewCatInput(false);
      showToast(`🏷️ Categoria "${createdCat.name}" criada!`, 'success');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('O título da tarefa é obrigatório.');
      return;
    }

    setLoading(true);
    setError('');

    const payload = {
      title: title.trim(),
      description: description.trim(),
      due_date: dueDate ? new Date(dueDate).toISOString() : null,
      priority,
      category_id: categoryId || null,
      tags
    };

    try {
      let res;
      if (taskToEdit) {
        // Edit task
        res = await fetch(`http://127.0.0.1:5000/api/tasks/${taskToEdit.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        // Create task
        res = await fetch('http://127.0.0.1:5000/api/tasks', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao salvar tarefa.');

      onSave(!!taskToEdit); // passa true se foi edição, false se foi criação
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card task-form-container">
      <h2>{taskToEdit ? 'Editar Tarefa' : 'Nova Tarefa'}</h2>
      {error && <div className="form-error">{error}</div>}

      <form onSubmit={handleSubmit} className="task-form">
        <div className="form-group">
          <label className="form-label" htmlFor="title">Título</label>
          <input
            id="title"
            type="text"
            className="input-control"
            placeholder="O que precisa ser feito?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="description">Descrição</label>
          <textarea
            id="description"
            className="input-control"
            rows="3"
            placeholder="Detalhes adicionais da tarefa..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="form-row">
          <div className="form-group col-6">
            <label className="form-label" htmlFor="due-date">Data Limite</label>
            <input
              id="due-date"
              type="date"
              className="input-control"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="form-group col-6">
            <label className="form-label" htmlFor="priority">Prioridade</label>
            <select
              id="priority"
              className="input-control"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="low">Baixa</option>
              <option value="medium">Média</option>
              <option value="high">Urgente</option>
            </select>
          </div>
        </div>

        {/* Categories Section */}
        <div className="form-group">
          <label className="form-label" htmlFor="category">Categoria</label>
          <div className="category-select-wrapper">
            <select
              id="category"
              className="input-control"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Nenhuma Categoria</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <button 
              type="button" 
              className="btn btn-secondary btn-icon-only"
              onClick={() => setShowNewCatInput(!showNewCatInput)}
            >
              +
            </button>
          </div>
        </div>

        {showNewCatInput && (
          <div className="new-category-inline glass-card">
            <h3>Criar Nova Categoria</h3>
            <div className="form-row">
              <input
                type="text"
                className="input-control"
                placeholder="Nome da categoria"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
              />
              <input
                type="color"
                className="input-color-picker"
                value={newCatColor}
                onChange={(e) => setNewCatColor(e.target.value)}
              />
            </div>
            <div className="new-cat-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowNewCatInput(false)}>Cancelar</button>
              <button type="button" className="btn btn-primary" onClick={handleCreateCategory}>Salvar</button>
            </div>
          </div>
        )}

        {/* Tag system */}
        <div className="form-group">
          <label className="form-label" htmlFor="tags">Tags / Etiquetas</label>
          <div className="tag-input-wrapper">
            <input
              id="tags"
              type="text"
              className="input-control"
              placeholder="Adicionar tag..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag(e))}
            />
            <button type="button" className="btn btn-secondary" onClick={handleAddTag}>Add</button>
          </div>
          <div className="chips-container">
            {tags.map((tag, index) => (
              <span key={index} className="chip">
                #{tag}
                <button type="button" className="chip-remove" onClick={() => handleRemoveTag(index)}>&times;</button>
              </span>
            ))}
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Salvando...' : 'Salvar Tarefa'}
          </button>
        </div>
      </form>
    </div>
  );
}
