import React, { useState } from 'react';
import { Plus, Edit2, Trash2, TrendingUp, BarChart2 } from 'lucide-react';
import useStore from '../store/useStore';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { PLATFORM_LABELS, WORK_TYPE_LABELS } from '../types';
import type { SalesLog, Platform } from '../types';

type FormData = Omit<SalesLog, 'id'>;

import type { Work } from '../types';

function emptySalesForm(works: Work[]): FormData {
  return {
    workId: works[0]?.id ?? '',
    date: new Date().toISOString().slice(0, 10),
    platform: 'fanza',
    salesCount: 0,
    revenue: 0,
    clicks: 0,
    favorites: 0,
    reviews: 0,
    snsPostCount: 0,
    improvementNotes: '',
    nextWorkHypothesis: '',
  };
}

type TabType = 'logs' | 'summary';

export function SalesManager() {
  const { works, salesLogs, addSalesLog, updateSalesLog, deleteSalesLog } = useStore();
  const [tab, setTab] = useState<TabType>('summary');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>(() => emptySalesForm(works));

  function setField<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function openNew() {
    setForm(emptySalesForm(works));
    setEditingId(null);
    setIsModalOpen(true);
  }

  function openEdit(log: SalesLog) {
    const { id, ...rest } = log;
    setForm(rest);
    setEditingId(id);
    setIsModalOpen(true);
  }

  function handleSubmit() {
    if (!form.workId) return;
    if (editingId) {
      updateSalesLog(editingId, form);
    } else {
      addSalesLog(form);
    }
    setIsModalOpen(false);
  }

  // ===== Summary Calculations =====
  const totalRevenue = salesLogs.reduce((sum, l) => sum + (l.revenue || 0), 0);
  const totalSales = salesLogs.reduce((sum, l) => sum + (l.salesCount || 0), 0);

  const revenueByPlatform: Record<Platform, number> = { fanza: 0, dlsite: 0, patreon: 0 };
  salesLogs.forEach((l) => { revenueByPlatform[l.platform] += l.revenue || 0; });

  const revenueByType: Record<string, number> = {};
  salesLogs.forEach((l) => {
    const work = works.find((w) => w.id === l.workId);
    if (work) {
      const label = WORK_TYPE_LABELS[work.type];
      revenueByType[label] = (revenueByType[label] || 0) + (l.revenue || 0);
    }
  });

  const revenueByTheme: Record<string, { revenue: number; count: number }> = {};
  salesLogs.forEach((l) => {
    const work = works.find((w) => w.id === l.workId);
    if (work && work.theme) {
      if (!revenueByTheme[work.theme]) revenueByTheme[work.theme] = { revenue: 0, count: 0 };
      revenueByTheme[work.theme].revenue += l.revenue || 0;
      revenueByTheme[work.theme].count += l.salesCount || 0;
    }
  });

  const topTheme = Object.entries(revenueByTheme).sort((a, b) => b[1].revenue - a[1].revenue)[0];

  const revenueByWork: Record<string, number> = {};
  salesLogs.forEach((l) => { revenueByWork[l.workId] = (revenueByWork[l.workId] || 0) + (l.revenue || 0); });
  const topWork = Object.entries(revenueByWork).sort((a, b) => b[1] - a[1])[0];
  const topWorkData = topWork ? works.find((w) => w.id === topWork[0]) : undefined;

  const inputClass = "w-full px-3 py-2 text-sm rounded-lg border border-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white";
  const labelClass = "block text-xs font-medium text-surface-600 mb-1";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">売上・改善ログ</h1>
          <p className="text-surface-500 text-sm mt-0.5">{salesLogs.length}件の記録</p>
        </div>
        <Button variant="primary" onClick={openNew}>
          <Plus size={15} /> ログを追加
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-100 rounded-lg p-1 w-fit">
        {(['summary', 'logs'] as TabType[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 text-sm rounded-md font-medium transition-colors
              ${tab === t ? 'bg-white text-surface-900 shadow-sm' : 'text-surface-500 hover:text-surface-700'}`}
          >
            {t === 'summary' ? '集計' : '詳細ログ'}
          </button>
        ))}
      </div>

      {tab === 'summary' && (
        <div className="space-y-5">
          {/* KPI */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card padding="md">
              <p className="text-xs text-surface-500">累計売上</p>
              <p className="text-xl font-bold text-surface-900 mt-1">¥{totalRevenue.toLocaleString()}</p>
            </Card>
            <Card padding="md">
              <p className="text-xs text-surface-500">累計販売数</p>
              <p className="text-xl font-bold text-surface-900 mt-1">{totalSales}件</p>
            </Card>
            <Card padding="md">
              <p className="text-xs text-surface-500">平均単価</p>
              <p className="text-xl font-bold text-surface-900 mt-1">
                ¥{totalSales > 0 ? Math.round(totalRevenue / totalSales).toLocaleString() : 0}
              </p>
            </Card>
            <Card padding="md">
              <p className="text-xs text-surface-500">作品数</p>
              <p className="text-xl font-bold text-surface-900 mt-1">{works.length}件</p>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Platform breakdown */}
            <Card>
              <CardHeader title="プラットフォーム別売上" />
              <div className="space-y-3">
                {(Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => {
                  const rev = revenueByPlatform[p];
                  const pct = totalRevenue > 0 ? Math.round((rev / totalRevenue) * 100) : 0;
                  return (
                    <div key={p}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-surface-600">{PLATFORM_LABELS[p]}</span>
                        <span className="font-medium">¥{rev.toLocaleString()} <span className="text-surface-400 text-xs">({pct}%)</span></span>
                      </div>
                      <div className="h-2 bg-surface-100 rounded-full overflow-hidden">
                        <div className="h-full bg-primary-400 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Type breakdown */}
            <Card>
              <CardHeader title="作品タイプ別売上" />
              {Object.keys(revenueByType).length === 0 ? (
                <p className="text-sm text-surface-400">データがありません</p>
              ) : (
                <div className="space-y-3">
                  {Object.entries(revenueByType).sort((a, b) => b[1] - a[1]).map(([type, rev]) => {
                    const pct = totalRevenue > 0 ? Math.round((rev / totalRevenue) * 100) : 0;
                    return (
                      <div key={type}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-surface-600">{type}</span>
                          <span className="font-medium">¥{rev.toLocaleString()} <span className="text-surface-400 text-xs">({pct}%)</span></span>
                        </div>
                        <div className="h-2 bg-surface-100 rounded-full overflow-hidden">
                          <div className="h-full bg-green-400 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            {/* Theme breakdown */}
            <Card>
              <CardHeader title="テーマ別売上" />
              {Object.keys(revenueByTheme).length === 0 ? (
                <p className="text-sm text-surface-400">データがありません</p>
              ) : (
                <div className="space-y-2">
                  {Object.entries(revenueByTheme).sort((a, b) => b[1].revenue - a[1].revenue).map(([theme, data]) => (
                    <div key={theme} className="flex items-center gap-3 py-1">
                      <span className="flex-1 text-sm text-surface-700">{theme}</span>
                      <span className="text-xs text-surface-400">{data.count}件</span>
                      <span className="text-sm font-medium text-surface-900">¥{data.revenue.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Insights */}
            <Card>
              <CardHeader title="インサイト" subtitle="次に作るべき作品の候補" />
              <div className="space-y-3">
                {topTheme && (
                  <div className="bg-primary-50 border border-primary-100 rounded-lg p-3">
                    <p className="text-xs font-semibold text-primary-600 mb-1">🏆 最も反応が良いテーマ</p>
                    <p className="text-sm font-bold text-primary-800">{topTheme[0]}</p>
                    <p className="text-xs text-primary-600">¥{topTheme[1].revenue.toLocaleString()} / {topTheme[1].count}件</p>
                  </div>
                )}
                {topWorkData && (
                  <div className="bg-green-50 border border-green-100 rounded-lg p-3">
                    <p className="text-xs font-semibold text-green-600 mb-1">📈 売上トップ作品</p>
                    <p className="text-sm font-bold text-green-800 truncate">{topWorkData.title}</p>
                    <p className="text-xs text-green-600">¥{(revenueByWork[topWorkData.id] || 0).toLocaleString()}</p>
                  </div>
                )}
                {topTheme && (
                  <div className="bg-amber-50 border border-amber-100 rounded-lg p-3">
                    <p className="text-xs font-semibold text-amber-600 mb-1">💡 次回作品候補</p>
                    <p className="text-sm text-amber-800">「{topTheme[0]}」テーマのシリーズ続編、または差分追加版</p>
                  </div>
                )}
                {!topTheme && (
                  <p className="text-sm text-surface-400">売上データを記録するとインサイトが表示されます</p>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === 'logs' && (
        <div className="space-y-3">
          {salesLogs.length === 0 ? (
            <Card>
              <div className="text-center py-12">
                <p className="text-surface-400 mb-4">売上ログがありません</p>
                <Button variant="primary" onClick={openNew}><Plus size={15} /> ログを追加</Button>
              </div>
            </Card>
          ) : (
            salesLogs.sort((a, b) => b.date.localeCompare(a.date)).map((log) => {
              const work = works.find((w) => w.id === log.workId);
              return (
                <Card key={log.id}>
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <Badge variant="info">{PLATFORM_LABELS[log.platform]}</Badge>
                        <span className="text-sm font-semibold text-surface-800 truncate">
                          {work?.title ?? '不明な作品'}
                        </span>
                        <span className="text-xs text-surface-400">{log.date}</span>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
                        {[
                          { label: '販売数', value: log.salesCount },
                          { label: '売上', value: `¥${(log.revenue || 0).toLocaleString()}` },
                          { label: 'クリック', value: log.clicks },
                          { label: 'お気に入り', value: log.favorites },
                          { label: 'レビュー', value: log.reviews },
                          { label: 'SNS投稿', value: log.snsPostCount },
                        ].map(({ label, value }) => (
                          <div key={label} className="bg-surface-50 rounded-lg py-2 px-1">
                            <p className="text-xs text-surface-400">{label}</p>
                            <p className="text-sm font-bold text-surface-800">{value}</p>
                          </div>
                        ))}
                      </div>
                      {log.improvementNotes && (
                        <div className="mt-3 text-xs text-surface-600">
                          <span className="font-semibold">改善メモ：</span>{log.improvementNotes}
                        </div>
                      )}
                      {log.nextWorkHypothesis && (
                        <div className="mt-1 text-xs text-primary-600">
                          <span className="font-semibold">次回への仮説：</span>{log.nextWorkHypothesis}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(log)} className="p-1.5 rounded-lg text-surface-400 hover:text-surface-600 hover:bg-surface-100">
                        <Edit2 size={15} />
                      </button>
                      <button onClick={() => deleteSalesLog(log.id)} className="p-1.5 rounded-lg text-surface-400 hover:text-red-500 hover:bg-red-50">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* Form Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? '売上ログを編集' : '売上ログを追加'} size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>作品</label>
              <select className={inputClass} value={form.workId} onChange={(e) => setField('workId', e.target.value)}>
                {works.map((w) => <option key={w.id} value={w.id}>{w.title}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>プラットフォーム</label>
              <select className={inputClass} value={form.platform} onChange={(e) => setField('platform', e.target.value as Platform)}>
                {(Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => (
                  <option key={p} value={p}>{PLATFORM_LABELS[p]}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>記録日</label>
            <input type="date" className={inputClass} value={form.date} onChange={(e) => setField('date', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              { key: 'salesCount', label: '販売数' },
              { key: 'revenue', label: '売上（円）' },
              { key: 'clicks', label: 'クリック数' },
              { key: 'favorites', label: 'お気に入り数' },
              { key: 'reviews', label: 'レビュー数' },
              { key: 'snsPostCount', label: 'SNS投稿数' },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className={labelClass}>{label}</label>
                <input type="number" min={0} className={inputClass}
                  value={(form as Record<string, unknown>)[key] as number || ''}
                  onChange={(e) => setField(key as keyof FormData, Number(e.target.value) as FormData[keyof FormData])} />
              </div>
            ))}
          </div>
          <div>
            <label className={labelClass}>改善メモ</label>
            <textarea rows={2} className={inputClass} value={form.improvementNotes} onChange={(e) => setField('improvementNotes', e.target.value)} placeholder="今回の売上から見えた改善点..." />
          </div>
          <div>
            <label className={labelClass}>次回作への仮説</label>
            <textarea rows={2} className={inputClass} value={form.nextWorkHypothesis} onChange={(e) => setField('nextWorkHypothesis', e.target.value)} placeholder="次の作品で試してみたいこと..." />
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
