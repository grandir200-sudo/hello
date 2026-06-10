import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, Edit2, Trash2, ShieldCheck, CheckCircle, AlertTriangle } from 'lucide-react';
import useStore from '../store/useStore';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import {
  WORK_TYPE_LABELS,
  PLATFORM_LABELS,
  WORK_STATUS_LABELS,
} from '../types';
import type { Work, WorkStatus } from '../types';

function getStatusVariant(status: WorkStatus) {
  const map: Record<WorkStatus, 'success' | 'warning' | 'info' | 'default' | 'danger' | 'purple'> = {
    planning: 'default',
    generating: 'info',
    selecting: 'info',
    editing: 'warning',
    cover_creating: 'warning',
    description_writing: 'warning',
    applying: 'purple',
    on_sale: 'success',
    improving: 'info',
  };
  return map[status] ?? 'default';
}

function isReadyToPublish(work: Work): boolean {
  return Object.values(work.compliance).every(Boolean);
}

export function WorkList() {
  const { works, deleteWork } = useStore();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<WorkStatus | 'all'>('all');

  const filtered = works.filter((w) => {
    const matchSearch =
      !searchQuery ||
      w.title.includes(searchQuery) ||
      w.theme.includes(searchQuery) ||
      w.characterName.includes(searchQuery);
    const matchStatus = statusFilter === 'all' || w.status === statusFilter;
    return matchSearch && matchStatus;
  });

  function handleDelete(work: Work) {
    if (confirm(`「${work.title}」を削除しますか？`)) {
      deleteWork(work.id);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">作品管理</h1>
          <p className="text-surface-500 text-sm mt-0.5">{works.length}件の作品</p>
        </div>
        <Button variant="primary" onClick={() => navigate('/works/new')}>
          <Plus size={15} />
          新規作品
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <input
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
            placeholder="タイトル、テーマ、キャラクター名で検索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <select
          className="px-3 py-2 text-sm rounded-lg border border-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as WorkStatus | 'all')}
        >
          <option value="all">すべてのステータス</option>
          {(Object.entries(WORK_STATUS_LABELS) as [WorkStatus, string][]).map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
      </div>

      {/* Work Cards */}
      {filtered.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <p className="text-surface-400 mb-4">作品が見つかりません</p>
            <Button variant="primary" onClick={() => navigate('/works/new')}>
              <Plus size={15} /> 最初の作品を登録
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((work) => {
            const ready = isReadyToPublish(work);
            const uncheckedCount = Object.values(work.compliance).filter((v) => !v).length;

            return (
              <Card key={work.id} padding="none">
                <div className="p-4 sm:p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-2 flex-wrap">
                        <Link
                          to={`/works/${work.id}`}
                          className="text-base font-semibold text-surface-900 hover:text-primary-600 transition-colors"
                        >
                          {work.title}
                        </Link>
                        <Badge variant={getStatusVariant(work.status)}>
                          {WORK_STATUS_LABELS[work.status]}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-surface-500">
                        {work.seriesName && <span>📚 {work.seriesName}</span>}
                        <span>🎭 {WORK_TYPE_LABELS[work.type]}</span>
                        <span>🎨 {work.theme}</span>
                        <span>👤 {work.characterName}（{work.characterAge}歳）</span>
                        <span>🖼️ {work.imageCount}枚</span>
                        {work.plannedPrice > 0 && <span>💰 ¥{work.plannedPrice.toLocaleString()}</span>}
                      </div>

                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {work.platforms.map((p) => (
                          <Badge key={p} variant="info">{PLATFORM_LABELS[p]}</Badge>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Link
                        to={`/works/${work.id}/compliance`}
                        className={`p-1.5 rounded-lg transition-colors ${ready
                          ? 'text-green-500 hover:bg-green-50'
                          : 'text-amber-500 hover:bg-amber-50'
                          }`}
                        title={ready ? '規約チェック完了' : `${uncheckedCount}項目 未確認`}
                      >
                        {ready ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
                      </Link>
                      <button
                        onClick={() => navigate(`/works/${work.id}/edit`)}
                        className="p-1.5 rounded-lg text-surface-400 hover:text-surface-600 hover:bg-surface-100 transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(work)}
                        className="p-1.5 rounded-lg text-surface-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {!ready && work.status !== 'planning' && (
                    <div className="mt-3 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 flex items-center gap-2">
                      <AlertTriangle size={13} className="text-amber-500 flex-shrink-0" />
                      <p className="text-xs text-amber-700">
                        規約チェックが{uncheckedCount}項目 未完了のため「公開準備完了」になっていません
                      </p>
                      <Link to={`/works/${work.id}/compliance`} className="ml-auto text-xs text-amber-700 font-medium hover:underline flex-shrink-0">
                        チェックする →
                      </Link>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
