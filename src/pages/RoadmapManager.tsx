import React, { useState } from 'react';
import { differenceInDays, format } from 'date-fns';
import { Target, CheckSquare, ChevronDown, ChevronUp, Edit2, Check } from 'lucide-react';
import useStore from '../store/useStore';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export function RoadmapManager() {
  const { roadmapPhases, roadmapStartDate, updateRoadmapPhase, setRoadmapStartDate } = useStore();
  const [expandedPhase, setExpandedPhase] = useState<string | null>(null);
  const [editingStartDate, setEditingStartDate] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(roadmapStartDate);

  const startDate = new Date(roadmapStartDate);
  const daysSinceStart = differenceInDays(new Date(), startDate) + 1;

  const currentPhaseId = roadmapPhases.find(
    (p) => daysSinceStart >= p.startDay && daysSinceStart <= p.endDay
  )?.id;

  function getPhaseStatus(phase: typeof roadmapPhases[0]) {
    if (daysSinceStart > phase.endDay) return 'completed';
    if (daysSinceStart >= phase.startDay && daysSinceStart <= phase.endDay) return 'current';
    return 'upcoming';
  }

  function toggleCheckItem(phaseId: string, itemId: string) {
    const phase = roadmapPhases.find((p) => p.id === phaseId);
    if (!phase) return;
    updateRoadmapPhase(phaseId, {
      checklist: phase.checklist.map((c) =>
        c.id === itemId ? { ...c, completed: !c.completed } : c
      ),
    });
  }

  function updatePhaseMemo(phaseId: string, memo: string) {
    updateRoadmapPhase(phaseId, { memo });
  }

  const totalItems = roadmapPhases.reduce((sum, p) => sum + p.checklist.length, 0);
  const completedItems = roadmapPhases.reduce(
    (sum, p) => sum + p.checklist.filter((c) => c.completed).length,
    0
  );
  const overallProgress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">90日ロードマップ</h1>
          <p className="text-surface-500 text-sm mt-0.5">開始 {roadmapStartDate} — 現在 {Math.max(daysSinceStart, 1)}日目</p>
        </div>
        <div className="flex items-center gap-2">
          {editingStartDate ? (
            <>
              <input
                type="date"
                className="px-3 py-1.5 text-sm rounded-lg border border-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
                value={tempStartDate}
                onChange={(e) => setTempStartDate(e.target.value)}
              />
              <Button size="sm" variant="primary" onClick={() => {
                setRoadmapStartDate(tempStartDate);
                setEditingStartDate(false);
              }}>
                <Check size={13} /> 保存
              </Button>
            </>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => setEditingStartDate(true)}>
              <Edit2 size={13} /> 開始日を変更
            </Button>
          )}
        </div>
      </div>

      {/* Overall Progress */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-surface-700">全体進捗</p>
          <p className="text-lg font-bold text-primary-600">{overallProgress}%</p>
        </div>
        <div className="h-3 bg-surface-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-500 rounded-full transition-all"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-surface-400">
          <span>チェック完了: {completedItems}/{totalItems}項目</span>
          <span>{Math.max(daysSinceStart, 1)}/90日目</span>
        </div>

        {/* Phase Progress Bar */}
        <div className="flex gap-1 mt-4">
          {roadmapPhases.map((phase) => {
            const status = getPhaseStatus(phase);
            return (
              <div
                key={phase.id}
                className={`flex-1 h-2 rounded-sm cursor-pointer transition-all
                  ${status === 'completed' ? 'bg-green-400' : status === 'current' ? 'bg-primary-500' : 'bg-surface-200'}`}
                title={`フェーズ${phase.phase}: ${phase.title}`}
                onClick={() => setExpandedPhase(expandedPhase === phase.id ? null : phase.id)}
              />
            );
          })}
        </div>
        <div className="flex justify-between mt-1 text-xs text-surface-400">
          <span>1日目</span>
          <span>90日目</span>
        </div>
      </Card>

      {/* Phase Cards */}
      <div className="space-y-3">
        {roadmapPhases.map((phase) => {
          const status = getPhaseStatus(phase);
          const completedInPhase = phase.checklist.filter((c) => c.completed).length;
          const phaseProgress = phase.checklist.length > 0
            ? Math.round((completedInPhase / phase.checklist.length) * 100)
            : 0;
          const isExpanded = expandedPhase === phase.id;

          return (
            <Card key={phase.id} padding="none">
              <div
                className="p-4 cursor-pointer hover:bg-surface-50 transition-colors rounded-xl"
                onClick={() => setExpandedPhase(isExpanded ? null : phase.id)}
              >
                <div className="flex items-start gap-3">
                  {/* Phase Number */}
                  <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold
                    ${status === 'completed' ? 'bg-green-500 text-white' :
                      status === 'current' ? 'bg-primary-600 text-white' :
                      'bg-surface-200 text-surface-500'}`}>
                    {status === 'completed' ? '✓' : phase.phase}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-sm font-semibold ${status === 'completed' ? 'text-surface-500' : 'text-surface-900'}`}>
                        {phase.title}
                      </span>
                      {status === 'current' && (
                        <Badge variant="info">現在のフェーズ</Badge>
                      )}
                      {status === 'completed' && (
                        <Badge variant="success">完了</Badge>
                      )}
                    </div>
                    <p className="text-xs text-surface-400 mt-0.5">{phase.startDay}〜{phase.endDay}日目 / {phase.description}</p>

                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex-1 h-1.5 bg-surface-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${status === 'completed' ? 'bg-green-400' : 'bg-primary-400'}`}
                          style={{ width: `${phaseProgress}%` }}
                        />
                      </div>
                      <span className="text-xs text-surface-400 flex-shrink-0">{completedInPhase}/{phase.checklist.length}</span>
                    </div>
                  </div>

                  <div className="text-surface-400 flex-shrink-0">
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="px-4 pb-4 border-t border-surface-100 pt-4 space-y-4">
                  {/* Checklist */}
                  <div>
                    <p className="text-xs font-semibold text-surface-500 uppercase tracking-wide mb-2">チェックリスト</p>
                    <div className="space-y-2">
                      {phase.checklist.map((item) => (
                        <label key={item.id} className="flex items-start gap-2.5 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => toggleCheckItem(phase.id, item.id)}
                            className="w-4 h-4 mt-0.5 rounded text-primary-600 flex-shrink-0"
                          />
                          <span className={`text-sm ${item.completed ? 'line-through text-surface-400' : 'text-surface-700 group-hover:text-surface-900'}`}>
                            {item.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Memo */}
                  <div>
                    <p className="text-xs font-semibold text-surface-500 uppercase tracking-wide mb-1">メモ</p>
                    <textarea
                      rows={3}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                      value={phase.memo}
                      placeholder="このフェーズの気づき、変更点、次への仮説などを記録..."
                      onChange={(e) => updatePhaseMemo(phase.id, e.target.value)}
                    />
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
