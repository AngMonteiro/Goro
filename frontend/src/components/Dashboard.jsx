import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Dashboard({ setActiveTab, triggerRefresh, refreshSignal }) {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recentTasks, setRecentTasks] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch stats
        const statsRes = await fetch('http://127.0.0.1:5000/api/tasks/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!statsRes.ok) throw new Error('Falha ao buscar estatísticas');
        const statsData = await statsRes.json();
        setStats(statsData);

        // Fetch recent tasks for simple summary list
        const tasksRes = await fetch('http://127.0.0.1:5000/api/tasks', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!tasksRes.ok) throw new Error('Falha ao buscar tarefas recentes');
        const tasksData = await tasksRes.json();
        
        // Filter out completed tasks and get the top 4 pending tasks ordered by proximity
        const pending = tasksData
          .filter(t => !t.completed)
          .sort((a, b) => {
            if (!a.due_date) return 1;
            if (!b.due_date) return -1;
            return new Date(a.due_date) - new Date(b.due_date);
          })
          .slice(0, 4);
          
        setRecentTasks(pending);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchDashboardData();
    }
  }, [token, refreshSignal]);

  if (loading) return <div className="dashboard-loading">Carregando painel...</div>;
  if (error) return <div className="dashboard-error">Erro: {error}</div>;

  const totalTasks = stats?.totalTasks || 0;
  const completedTasks = stats?.completedTasks || 0;
  const completedToday = stats?.completedToday || 0;
  const overdueTasks = stats?.overdueTasks || 0;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="dashboard-view">
      <header className="dashboard-header">
        <div>
          <h1>Painel de Controle</h1>
          <p className="subtitle">Uma visão geral da sua produtividade e compromissos</p>
        </div>
        <button className="btn btn-primary" onClick={() => setActiveTab('tasks')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nova Tarefa
        </button>
      </header>

      {/* Grid de Cartões de Métricas */}
      <section className="metrics-grid">
        <div className="glass-card metric-card">
          <div className="metric-icon total">
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7C5.89543 5 5 5.89543 5 7V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V7C19 5.89543 18.1046 5 17 5H15M9 5C9 6.10457 9.89543 7 11 7H13C14.1046 7 15 6.10457 15 5M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5"/>
            </svg>
          </div>
          <div className="metric-info">
            <h3>Total de Tarefas</h3>
            <p className="value">{totalTasks}</p>
          </div>
        </div>

        <div className="glass-card metric-card">
          <div className="metric-icon today">
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="metric-info">
            <h3>Concluídas Hoje</h3>
            <p className="value">{completedToday}</p>
          </div>
        </div>

        <div className="glass-card metric-card">
          <div className="metric-icon overdue">
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div className="metric-info">
            <h3>Atrasadas</h3>
            <p className="value highlight-danger">{overdueTasks}</p>
          </div>
        </div>

        <div className="glass-card metric-card">
          <div className="metric-icon rate">
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 3.055A9.003 9.003 0 1020.945 13H11V3.055z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
            </svg>
          </div>
          <div className="metric-info">
            <h3>Taxa de Conclusão</h3>
            <p className="value">{completionRate}%</p>
          </div>
        </div>
      </section>

      {/* Grid de Gráficos e Distribuição */}
      <div className="dashboard-grid">
        {/* Lado Esquerdo: Tarefas urgentes ou próximas */}
        <section className="glass-card dashboard-section">
          <h2>Próximos Compromissos</h2>
          <div className="recent-tasks-list">
            {recentTasks.length === 0 ? (
              <p className="empty-text">Nenhuma tarefa pendente agendada.</p>
            ) : (
              recentTasks.map(task => (
                <div key={task.id} className="recent-task-item">
                  <div className="task-indicator" style={{ backgroundColor: task.category_color || '#64748b' }}></div>
                  <div className="task-details">
                    <h4>{task.title}</h4>
                    <span className="task-due">
                      {task.due_date 
                        ? `Prazo: ${new Date(task.due_date).toLocaleDateString('pt-BR')}` 
                        : 'Sem prazo'}
                    </span>
                  </div>
                  <span className={`badge badge-priority-${task.priority}`}>
                    {task.priority === 'high' ? 'Urgente' : task.priority === 'medium' ? 'Média' : 'Baixa'}
                  </span>
                </div>
              ))
            )}
          </div>
          <button className="btn btn-secondary w-full" style={{ marginTop: '16px' }} onClick={() => setActiveTab('tasks')}>
            Ver todas as tarefas
          </button>
        </section>

        {/* Lado Direito: Métricas de Distribuição por Categoria e Prioridade */}
        <section className="glass-card dashboard-section">
          <h2>Distribuição por Categoria</h2>
          <div className="category-stats-list">
            {stats?.categoryStats && stats.categoryStats.length > 0 ? (
              stats.categoryStats.map((cat, idx) => {
                // simple horizontal bar chart
                const catCount = cat.count || 0;
                const percentage = totalTasks > 0 ? (catCount / totalTasks) * 100 : 0;
                return (
                  <div key={idx} className="category-stat-item">
                    <div className="category-info">
                      <span className="cat-dot" style={{ backgroundColor: cat.color }}></span>
                      <span className="cat-name">{cat.name}</span>
                      <span className="cat-count">{catCount} ativas</span>
                    </div>
                    <div className="progress-bar-bg">
                      <div 
                        className="progress-bar-fill" 
                        style={{ width: `${percentage}%`, backgroundColor: cat.color }}
                      ></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="empty-text">Nenhuma categoria criada.</p>
            )}
          </div>

          <h2 style={{ marginTop: '24px' }}>Divisão de Prioridades (Ativas)</h2>
          <div className="priority-distribution">
            <div className="priority-pill">
              <span className="dot bg-danger"></span>
              <span>Altas / Urgentes: <strong>{stats?.priorityStats?.high || 0}</strong></span>
            </div>
            <div className="priority-pill">
              <span className="dot bg-warning"></span>
              <span>Médias: <strong>{stats?.priorityStats?.medium || 0}</strong></span>
            </div>
            <div className="priority-pill">
              <span className="dot bg-success"></span>
              <span>Baixas: <strong>{stats?.priorityStats?.low || 0}</strong></span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
