import React, { useState } from 'react';
import { Plus, Edit2, Trash2, ExternalLink, Search } from 'lucide-react';
import useStore from '../store/useStore';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import type { CompetitorResearch, CompetitorPlatform } from '../types';

const PLATFORM_LABELS: Record<CompetitorPlatform, string> = {
  fanza: 'FANZA同人',
  dlsite: 'DLsite',
  patreon: 'Patreon',
  other: 'その他',
};

const PLATFORM_VARIANTS: Record<CompetitorPlatform, 'info' | 'success' | 'purple' | 'default'> = {
  fanza: 'info',
  dlsite: 'success',
  patreon: 'purple',
  other: 'default',
};

type FormData = Omit<CompetitorResearch, 'id'>;

const emptyForm: FormData = {
  platform: 'fanza',
  title: '',
  url: '',
  price: 0,
  imageCount: 0,
  coverFeatures: '',
  titleFeatures: '',
  descriptionFeatures: '',
  reviewNotes: '',
  learnings: '',
  researchDate: new Date().toISOString().slice(0, 10),
};

export function CompetitorList() {
  const { competitorResearch, addCompetitorResearch, updateCompetitorResearch, deleteCompetitorResearch } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<CompetitorPlatform | 'all'>('all');

  const filtered = competitorResearch.filter((c) => {
    const matchSearch = !searchQuery || c.title.includes(searchQuery) || c.learnings.includes(searchQuery);
    const matchPlatform = platformFilter === 'all' || c.platform === platformFilter;
    return matchSearch && matchPlatform;
  });

  function openNew() {
    setForm({ ...emptyForm, researchDate: new Date().toISOString().slice(0, 10) });
    setEditingId(null);
    setIsModalOpen(true);
  }

  function openEdit(item: CompetitorResearch) {
    const { id, ...rest } = item;
    setForm(rest);
    setEditingId(id);
    setIsModalOpen(true);
  }

  function handleSubmit() {
    if (!form.title.trim()) return;
    if (editingId) {
      updateCompetitorResearch(editingId, form);
    } else {
      addCompetitorResearch(form);
    }
    setIsModalOpen(false);
  }

  function setField<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  const inputClass = "w-full px-3 py-2 text-sm rounded-lg border border-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white";
  const labelClass = "block text-xs font-medium text-surface-600 mb-1";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">競合調査メモ</h1>
          <p className="text-surface-500 text-sm mt-0.5">{competitorResearch.length}件の調査記録</p>
        </div>
        <Button variant="primary" onClick={openNew}>
          <Plus size={15} /> 調査を追加
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <input
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
            placeholder="タイトル、学びで検索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <select
          className="px-3 py-2 text-sm rounded-lg border border-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value as CompetitorPlatform | 'all')}
        >
          <option value="all">すべてのプラットフォーム</option>
          {(Object.keys(PLATFORM_LABELS) as CompetitorPlatform[]).map((p) => (
            <option key={p} value={p}>{PLATFORM_LABELS[p]}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <p className="text-surface-400 mb-4">競合調査がありません</p>
            <Button variant="primary" onClick={openNew}><Plus size={15} /> 最初の調査を追加</Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <Card key={item.id}>
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <Badge variant={PLATFORM_VARIANTS[item.platform]}>{PLATFORM_LABELS[item.platform]}</Badge>
                    <span className="text-sm font-semibold text-surface-900">{item.title}</span>
                    {item.url && (
                      <a href={item.url} target="_blank" rel="noopener noreferrer"
                        className="text-surface-400 hover:text-primary-600 transition-colors">
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-surface-500 mb-3">
                    {item.price > 0 && <span>💰 ¥{item.price.toLocaleString()}</span>}
                    {item.imageCount > 0 && <span>🖼️ {item.imageCount}枚</span>}
                    <span>📅 {item.researchDate}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {item.coverFeatures && (
                      <div className="bg-surface-50 rounded-lg p-2.5">
                        <p className="text-xs font-semibold text-surface-500 mb-1">表紙の特徴</p>
                        <p className="text-xs text-surface-700">{item.coverFeatures}</p>
                      </div>
                    )}
                    {item.titleFeatures && (
                      <div className="bg-surface-50 rounded-lg p-2.5">
                        <p className="text-xs font-semibold text-surface-500 mb-1">タイトルの特徴</p>
                        <p className="text-xs text-surface-700">{item.titleFeatures}</p>
                      </div>
                    )}
                    {item.reviewNotes && (
                      <div className="bg-surface-50 rounded-lg p-2.5">
                        <p className="text-xs font-semibold text-surface-500 mb-1">レビュー・反応</p>
                        <p className="text-xs text-surface-700">{item.reviewNotes}</p>
                      </div>
                    )}
                    {item.learnings && (
                      <div className="bg-primary-50 border border-primary-100 rounded-lg p-2.5">
                        <p className="text-xs font-semibold text-primary-600 mb-1">💡 自分の作品に活かせる学び</p>
                        <p className="text-xs text-primary-800">{item.learnings}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => openEdit(item)}
                    className="p-1.5 rounded-lg text-surface-400 hover:text-surface-600 hover:bg-surface-100">
                    <Edit2 size={15} />
                  </button>
                  <button onClick={() => deleteCompetitorResearch(item.id)}
                    className="p-1.5 rounded-lg text-surface-400 hover:text-red-500 hover:bg-red-50">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? '競合調査を編集' : '競合調査を追加'}
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>プラットフォーム</label>
              <select className={inputClass} value={form.platform} onChange={(e) => setField('platform', e.target.value as CompetitorPlatform)}>
                {(Object.keys(PLATFORM_LABELS) as CompetitorPlatform[]).map((p) => (
                  <option key={p} value={p}>{PLATFORM_LABELS[p]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>調査日</label>
              <input type="date" className={inputClass} value={form.researchDate} onChange={(e) => setField('researchDate', e.target.value)} />
            </div>
          </div>

          <div>
            <label className={labelClass}>作品タイトル <span className="text-red-500">*</span></label>
            <input className={inputClass} value={form.title} onChange={(e) => setField('title', e.target.value)} placeholder="競合作品のタイトル" />
          </div>

          <div>
            <label className={labelClass}>URL</label>
            <input className={inputClass} value={form.url} onChange={(e) => setField('url', e.target.value)} placeholder="https://..." />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>価格（円）</label>
              <input type="number" min={0} className={inputClass} value={form.price || ''} onChange={(e) => setField('price', Number(e.target.value))} />
            </div>
            <div>
              <label className={labelClass}>枚数/ページ数</label>
              <input type="number" min={0} className={inputClass} value={form.imageCount || ''} onChange={(e) => setField('imageCount', Number(e.target.value))} />
            </div>
          </div>

          <div>
            <label className={labelClass}>表紙の特徴</label>
            <textarea rows={2} className={inputClass} value={form.coverFeatures} onChange={(e) => setField('coverFeatures', e.target.value)} placeholder="表紙のデザイン、色、構図の特徴..." />
          </div>

          <div>
            <label className={labelClass}>タイトルの特徴</label>
            <textarea rows={2} className={inputClass} value={form.titleFeatures} onChange={(e) => setField('titleFeatures', e.target.value)} placeholder="キーワード、文体、構成..." />
          </div>

          <div>
            <label className={labelClass}>商品説明の特徴</label>
            <textarea rows={2} className={inputClass} value={form.descriptionFeatures} onChange={(e) => setField('descriptionFeatures', e.target.value)} placeholder="訴求ポイント、文章構成..." />
          </div>

          <div>
            <label className={labelClass}>レビュー・反応のメモ</label>
            <textarea rows={2} className={inputClass} value={form.reviewNotes} onChange={(e) => setField('reviewNotes', e.target.value)} placeholder="レビュー数、評価、コメントの傾向..." />
          </div>

          <div>
            <label className={labelClass}>💡 自分の作品に活かせる学び</label>
            <textarea rows={3} className={inputClass} value={form.learnings} onChange={(e) => setField('learnings', e.target.value)} placeholder="この調査から何を学んだか、自分の作品にどう活かすか..." />
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>キャンセル</Button>
            <Button variant="primary" onClick={handleSubmit}>{editingId ? '変更を保存' : '追加する'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
