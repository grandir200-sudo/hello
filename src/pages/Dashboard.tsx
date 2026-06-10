import React from 'react';
import { Link } from 'react-router-dom';
import { format, differenceInDays } from 'date-fns';
import { ja } from 'date-fns/locale';
import {
  BookOpen,
  AlertTriangle,
  TrendingUp,
  Clock,
  CheckCircle,
  ChevronRight,
  Target,
  Zap,
} from 'lucide-react';
import useStore from '../store/useStore';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { WORK_STATUS_LABELS, TASK_TYPE_LABELS, PLATFORM_LABELS } from '../types';
import type { WorkStatus, Work } from '../types';

function getStatusVariant(status: WorkStatus): 'success' | 'warning' | 'info' | 'default' | 'danger' {
  const map: Record<WorkStatus, 'success' | 'warning' | 'info' | 'default' | 'danger'> = {
    planning: 'default',
    generating: 'info',
    selecting: 'info',
    editing: 'warning',
    cover_creating: 'warning',
    description_writing: 'warning',
    applying: 'purple' as 'info',
    on_sale: 'success',
    improving: 'info',
  };
  return map[status] || 'default';
}

function isReadyToPublish(work: Work): boolean {
  return Object.values(work.compliance).every(Boolean);
}

export function Dashboard() {
  const { works, dailyTasks, roadmapPhases, salesLogs, roadmapStartDate, getTodayTask } = useStore();

  const today = format(new Date(), 'yyyy-MM-dd');
  const todayTask = getTodayTask();

  const completedTasks = todayTask?.tasks.filter((t) => t.completed).length ?? 0;
  const totalTasks = todayTask?.tasks.length ?? 0;
  const taskProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const notReadyWorks = works.filter((w) => !isReadyToPublish(w) && w.status !== 'planning' && w.status !== 'generating' && w.status !== 'selecting');
  const onSaleWorks = works.filter((w) => w.status === 'on_sale');

  const startDate = new Date(roadmapStartDate);
  const daysSinceStart = differenceInDays(new Date(), startDate) + 1;
  const currentPhase = roadmapPhases.find(
    (p) => daysSinceStart >= p.startDay && daysSinceStart <= p.endDay
  );

  const totalRevenue = salesLogs.reduce((sum, l) => sum + (l.revenue || 0), 0);
  const totalSales = salesLogs.reduce((sum, l) => sum + (l.salesCount || 0), 0);

  const recentDate = format(new Date(), 'M月d日(E)', { locale: ja });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">ダッシュボード</h1>
          <p className="text-surface-500 text-sm mt-0.5">{recentDate} — 今日も5時間、着実に前進しましょう</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-surface-400">ロードマップ開始から</p>
          <p className="text-lg font-bold text-primary-600">{Math.max(daysSinceStart, 1)}日目</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card padding="md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-surface-500 font-medium">総作品数</p>
              <p className="text-2xl font-bold text-surface-900 mt-1">{works.length}</p>
              <p className="text-xs text-surface-400 mt-0.5">販売中 {onSaleWorks.length}件</p>
            </div>
            <BookOpen size={20} className="text-primary-400 mt-0.5" />
          </div>
        </Card>

        <Card padding="md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-surface-500 font-medium">今日の進捗</p>
              <p className="text-2xl font-bold text-surface-900 mt-1">{taskProgress}%</p>
              <p className="text-xs text-surface-400 mt-0.5">{completedTasks}/{totalTasks} タスク完了</p>
            </div>
            <CheckCircle size={20} className={taskProgress === 100 ? 'text-green-400 mt-0.5' : 'text-surface-300 mt-0.5'} />
          </div>
        </Card>

        <Card padding="md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-surface-500 font-medium">累計売上</p>
              <p className="text-2xl font-bold text-surface-900 mt-1">¥{totalRevenue.toLocaleString()}</p>
              <p className="text-xs text-surface-400 mt-0.5">計 {totalSales}件販売</p>
            </div>
            <TrendingUp size={20} className="text-green-400 mt-0.5" />
          </div>
        </Card>

        <Card padding="md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-surface-500 font-medium">要チェック</p>
              <p className="text-2xl font-bold text-surface-900 mt-1">{notReadyWorks.length}</p>
              <p className="text-xs text-surface-400 mt-0.5">公開準備未完了</p>
            </div>
            <AlertTriangle size={20} className={notReadyWorks.length > 0 ? 'text-amber-400 mt-0.5' : 'text-surface-300 mt-0.5'} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 今日の作業 */}
        <Card>
          <CardHeader
            title="今日の作業（5時間プラン）"
            subtitle={`合計 300分 / ${totalTasks}タスク`}
            action={
              <Link to="/daily" className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
                詳細 <ChevronRight size={13} />
              </Link>
            }
          />
          <div className="space-y-2">
            {todayTask?.tasks.map((task, i) => (
              <div key={i} className="flex items-center gap-3 py-1.5">
                <div className={`w-4 h-4 rounded flex-shrink-0 flex items-center justify-center ${task.completed ? 'bg-green-500' : 'bg-surface-200'}`}>
                  {task.completed && <CheckCircle size={12} className="text-white" />}
                </div>
                <div className="flex-1 min-w-0">
                  <span className={`text-sm ${task.completed ? 'line-through text-surface-400' : 'text-surface-700'}`}>
                    {TASK_TYPE_LABELS[task.type]}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-surface-400 flex-shrink-0">
                  <Clock size={11} />
                  {task.plannedMinutes}分
                </div>
              </div>
            ))}
          </div>

          {taskProgress > 0 && (
            <div className="mt-4">
              <div className="flex justify-between text-xs text-surface-500 mb-1">
                <span>本日の進捗</span>
                <span>{taskProgress}%</span>
              </div>
              <div className="h-2 bg-surface-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-500 rounded-full transition-all"
                  style={{ width: `${taskProgress}%` }}
                />
              </div>
            </div>
          )}
        </Card>

        {/* ロードマップ現在地 */}
        <Card>
          <CardHeader
            title="90日ロードマップ"
            subtitle={`${daysSinceStart}日目 / 90日`}
            action={
              <Link to="/roadmap" className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
                詳細 <ChevronRight size={13} />
              </Link>
            }
          />

          {currentPhase ? (
            <div className="space-y-3">
              <div className="bg-primary-50 border border-primary-100 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <Target size={14} className="text-primary-600" />
                  <span className="text-xs font-semibold text-primary-700">現在のフェーズ</span>
                </div>
                <p className="text-sm font-bold text-primary-800">{currentPhase.title}</p>
                <p className="text-xs text-primary-600 mt-0.5">{currentPhase.startDay}〜{currentPhase.endDay}日目</p>
              </div>

              <div className="space-y-1.5">
                {currentPhase.checklist.slice(0, 4).map((item) => (
                  <div key={item.id} className="flex items-center gap-2 text-sm">
                    <div className={`w-3.5 h-3.5 rounded-sm flex-shrink-0 border ${item.completed ? 'bg-green-500 border-green-500' : 'border-surface-300'}`}>
                      {item.completed && <span className="block w-full h-full flex items-center justify-center text-white text-xs leading-none">✓</span>}
                    </div>
                    <span className={item.completed ? 'text-surface-400 line-through' : 'text-surface-700'}>
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {roadmapPhases.map((phase) => {
                const isCompleted = daysSinceStart > phase.endDay;
                const completedItems = phase.checklist.filter((c) => c.completed).length;
                const progress = phase.checklist.length > 0
                  ? Math.round((completedItems / phase.checklist.length) * 100)
                  : 0;

                return (
                  <div key={phase.id} className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold
                      ${isCompleted ? 'bg-green-500 text-white' : 'bg-surface-200 text-surface-500'}`}>
                      {phase.phase}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-surface-700 truncate">{phase.title}</p>
                      <div className="h-1 bg-surface-100 rounded-full mt-1">
                        <div className="h-full bg-primary-400 rounded-full" style={{ width: `${progress}%` }} />
                      </div>
                    </div>
                    <span className="text-xs text-surface-400 flex-shrink-0">{progress}%</span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 公開準備が整っていない作品 */}
        <Card>
          <CardHeader
            title="公開準備チェック待ち"
            subtitle="規約チェック未完了の作品"
            action={
              notReadyWorks.length > 0 ? (
                <Badge variant="warning">{notReadyWorks.length}件</Badge>
              ) : (
                <Badge variant="success">すべて完了</Badge>
              )
            }
          />
          {notReadyWorks.length > 0 ? (
            <div className="space-y-2">
              {notReadyWorks.slice(0, 5).map((work) => {
                const unchecked = Object.values(work.compliance).filter((v) => !v).length;
                return (
                  <Link
                    key={work.id}
                    to={`/works/${work.id}/compliance`}
                    className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-surface-50 transition-colors"
                  >
                    <AlertTriangle size={14} className="text-amber-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-surface-800 truncate">{work.title}</p>
                      <p className="text-xs text-surface-400">{unchecked}項目 未確認</p>
                    </div>
                    <Badge variant={getStatusVariant(work.status)}>
                      {WORK_STATUS_LABELS[work.status]}
                    </Badge>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm text-green-600 py-3">
              <CheckCircle size={16} />
              <span>チェック待ちの作品はありません</span>
            </div>
          )}
        </Card>

        {/* 最近の作品 */}
        <Card>
          <CardHeader
            title="作品一覧"
            subtitle="最近の作品"
            action={
              <Link to="/works" className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
                すべて見る <ChevronRight size={13} />
              </Link>
            }
          />
          <div className="space-y-2">
            {works.slice(0, 5).map((work) => (
              <Link
                key={work.id}
                to={`/works/${work.id}`}
                className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-surface-50 transition-colors group"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-800 truncate">{work.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-surface-400">{work.platforms.map((p) => PLATFORM_LABELS[p]).join('・')}</span>
                  </div>
                </div>
                <Badge variant={getStatusVariant(work.status)}>
                  {WORK_STATUS_LABELS[work.status]}
                </Badge>
              </Link>
            ))}
            {works.length === 0 && (
              <p className="text-sm text-surface-400 py-3 text-center">作品が登録されていません</p>
            )}
          </div>
        </Card>
      </div>

      {/* 注意書き */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle size={16} className="text-amber-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-amber-800">
            <p className="font-semibold mb-1">重要なお知らせ</p>
            <p>FANZA同人・DLsite・Patreon の規約は随時更新されます。作品公開前には必ず各プラットフォームの最新規約を確認してください。本アプリは管理補助ツールであり、規約遵守の最終判断はご自身でお願いします。</p>
          </div>
        </div>
      </div>
    </div>
  );
}
