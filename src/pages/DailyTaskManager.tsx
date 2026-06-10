import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';
import { Clock, CheckCircle, Circle, ChevronDown, ChevronUp } from 'lucide-react';
import useStore from '../store/useStore';
import { Card, CardHeader } from '../components/ui/Card';
import { TASK_TYPE_LABELS } from '../types';
import type { TaskType, TaskItem } from '../types';

const TASK_TIPS: Record<TaskType, string> = {
  market_research: 'FANZA同人・DLsiteのランキングを確認。売れているタイトル・表紙・価格帯をメモする',
  image_generation: 'キャラクター設定を固めて画像を生成。選別は「使える」「要修正」「NG」の3つに分類',
  editing: '手指・目・背景文字・身体構造の破綻を確認。規約に合わせた修正を行う',
  commercialization: '表紙作成・商品説明文・価格設定・タグ付けを行い、販売申請の準備をする',
  posting: 'SNS告知文の作成・投稿。プラットフォームへの申請・アップロードを行う',
  recording: '本日の作業を振り返り、売上データの確認、明日の計画を立てる',
};

const TASK_COLORS: Record<TaskType, string> = {
  market_research: 'bg-blue-500',
  image_generation: 'bg-purple-500',
  editing: 'bg-yellow-500',
  commercialization: 'bg-orange-500',
  posting: 'bg-pink-500',
  recording: 'bg-green-500',
};

export function DailyTaskManager() {
  const { getTodayTask, updateDailyTask } = useStore();
  const [expandedTask, setExpandedTask] = useState<TaskType | null>(null);

  const todayTask = getTodayTask();
  const today = format(new Date(), 'yyyy年M月d日(E)', { locale: ja });

  if (!todayTask) return null;

  const completedCount = todayTask.tasks.filter((t) => t.completed).length;
  const totalMinutes = todayTask.tasks.reduce((sum, t) => sum + t.plannedMinutes, 0);
  const completedMinutes = todayTask.tasks.filter((t) => t.completed).reduce((sum, t) => sum + t.plannedMinutes, 0);
  const progress = Math.round((completedCount / todayTask.tasks.length) * 100);

  function updateTask(taskType: TaskType, updates: Partial<TaskItem>) {
    const newTasks = todayTask!.tasks.map((t) =>
      t.type === taskType ? { ...t, ...updates } : t
    );
    updateDailyTask(todayTask!.id, { tasks: newTasks });
  }

  function toggleComplete(task: TaskItem) {
    updateTask(task.type, { completed: !task.completed });
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">今日の作業</h1>
        <p className="text-surface-500 text-sm mt-0.5">{today} — 合計 {totalMinutes}分（5時間）</p>
      </div>

      {/* Progress Overview */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm font-semibold text-surface-700">本日の進捗</p>
            <p className="text-xs text-surface-400 mt-0.5">{completedCount}/{todayTask.tasks.length} タスク完了</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-primary-600">{progress}%</p>
            <p className="text-xs text-surface-400">{completedMinutes}/{totalMinutes}分</p>
          </div>
        </div>
        <div className="h-3 bg-surface-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Time Bar */}
        <div className="flex gap-0.5 mt-3 rounded-full overflow-hidden h-2">
          {todayTask.tasks.map((task) => (
            <div
              key={task.type}
              className={`${TASK_COLORS[task.type]} ${task.completed ? 'opacity-100' : 'opacity-30'} transition-opacity`}
              style={{ flex: task.plannedMinutes }}
              title={`${TASK_TYPE_LABELS[task.type]}: ${task.plannedMinutes}分`}
            />
          ))}
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
          {todayTask.tasks.map((task) => (
            <span key={task.type} className="flex items-center gap-1 text-xs text-surface-400">
              <span className={`w-2 h-2 rounded-full ${TASK_COLORS[task.type]}`} />
              {TASK_TYPE_LABELS[task.type]}
            </span>
          ))}
        </div>
      </Card>

      {/* Task List */}
      <div className="space-y-3">
        {todayTask.tasks.map((task) => (
          <Card key={task.type} padding="none">
            <div className="p-4">
              <div className="flex items-start gap-3">
                <button
                  onClick={() => toggleComplete(task)}
                  className={`mt-0.5 flex-shrink-0 transition-colors ${task.completed ? 'text-green-500' : 'text-surface-300 hover:text-surface-500'}`}
                >
                  {task.completed ? <CheckCircle size={22} /> : <Circle size={22} />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${TASK_COLORS[task.type]}`} />
                    <span className={`text-sm font-semibold ${task.completed ? 'line-through text-surface-400' : 'text-surface-800'}`}>
                      {TASK_TYPE_LABELS[task.type]}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-surface-400 ml-1">
                      <Clock size={11} />
                      {task.plannedMinutes}分
                    </span>
                  </div>
                  <p className="text-xs text-surface-500 mt-1 ml-4">{TASK_TIPS[task.type]}</p>
                </div>

                <button
                  onClick={() => setExpandedTask(expandedTask === task.type ? null : task.type)}
                  className="text-surface-400 hover:text-surface-600 p-1 flex-shrink-0"
                >
                  {expandedTask === task.type ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>

              {/* Expanded Detail */}
              {expandedTask === task.type && (
                <div className="mt-4 space-y-3 pl-1">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-surface-600 mb-1">
                        実際の作業時間（分）
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={300}
                        className="w-full px-3 py-1.5 text-sm rounded-lg border border-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                        value={task.actualMinutes || ''}
                        placeholder={`目安: ${task.plannedMinutes}分`}
                        onChange={(e) => updateTask(task.type, { actualMinutes: Number(e.target.value) })}
                      />
                    </div>
                    <div className="flex items-end">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => toggleComplete(task)}
                          className="w-4 h-4 rounded text-primary-600"
                        />
                        <span className="text-sm text-surface-700">完了</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-surface-600 mb-1">
                      作業メモ
                    </label>
                    <textarea
                      rows={2}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                      value={task.memo}
                      placeholder="今日やったこと、気づいたことをメモ..."
                      onChange={(e) => updateTask(task.type, { memo: e.target.value })}
                    />
                  </div>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Daily Memo */}
      <Card>
        <CardHeader title="今日の振り返りメモ" />
        <textarea
          rows={4}
          className="w-full px-3 py-2 text-sm rounded-lg border border-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
          value={todayTask.totalMemo}
          placeholder="今日の総括、明日への改善点、気づいたことなどを自由に記録..."
          onChange={(e) => updateDailyTask(todayTask.id, { totalMemo: e.target.value })}
        />
      </Card>

      {progress === 100 && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <p className="text-green-700 font-semibold">🎉 本日のタスクをすべて完了しました！お疲れさまでした。</p>
        </div>
      )}
    </div>
  );
}
