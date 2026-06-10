import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import useStore from '../store/useStore';
import { Button } from '../components/ui/Button';
import {
  WORK_TYPE_LABELS,
  PLATFORM_LABELS,
  WORK_STATUS_LABELS,
  COMPLIANCE_LABELS,
} from '../types';
import type { Work, WorkType, Platform, WorkStatus, ComplianceChecklist } from '../types';

const defaultCompliance: ComplianceChecklist = {
  allCharactersAdult: false,
  noMinorAppearance: false,
  noRealPerson: false,
  noRealInstitutionNames: false,
  noImitation: false,
  aiDisclosed: false,
  qualityChecked: false,
  adultContentChecked: false,
  fanzaChecked: false,
  dlsiteChecked: false,
  patreonChecked: false,
};

type FormData = Omit<Work, 'id' | 'createdAt' | 'updatedAt'>;

export function WorkForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { works, addWork, updateWork } = useStore();

  const existing = id ? works.find((w) => w.id === id) : undefined;

  const [form, setForm] = useState<FormData>(
    existing ?? {
      title: '',
      seriesName: '',
      type: 'cg_collection',
      theme: '',
      characterName: '',
      characterAge: 18,
      platforms: ['fanza'],
      status: 'planning',
      plannedPrice: 660,
      imageCount: 30,
      description: '',
      warnings: '',
      notes: '',
      publishDate: '',
      salesMemo: '',
      compliance: defaultCompliance,
    }
  );

  const [error, setError] = useState('');

  function setField<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function togglePlatform(platform: Platform) {
    setForm((prev) => ({
      ...prev,
      platforms: prev.platforms.includes(platform)
        ? prev.platforms.filter((p) => p !== platform)
        : [...prev.platforms, platform],
    }));
  }

  function setCompliance(key: keyof ComplianceChecklist, value: boolean) {
    setForm((prev) => ({
      ...prev,
      compliance: { ...prev.compliance, [key]: value },
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) { setError('作品タイトルを入力してください'); return; }
    if (form.characterAge < 18) { setError('キャラクターの年齢は18歳以上にしてください'); return; }
    if (form.platforms.length === 0) { setError('販売先を1つ以上選択してください'); return; }

    if (existing) {
      updateWork(existing.id, form);
    } else {
      addWork(form);
    }
    navigate('/works');
  }

  const inputClass = "w-full px-3 py-2 text-sm rounded-lg border border-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white";
  const labelClass = "block text-sm font-medium text-surface-700 mb-1";
  const sectionClass = "bg-surface-50 rounded-xl p-5 space-y-4";

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-surface-900">
          {existing ? '作品を編集' : '新規作品を登録'}
        </h1>
        <p className="text-surface-500 text-sm mt-1">すべてのキャラクターは18歳以上の架空の成人として登録してください</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-5">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 基本情報 */}
        <div className={sectionClass}>
          <h2 className="text-sm font-bold text-surface-700 uppercase tracking-wide">基本情報</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass}>作品タイトル <span className="text-red-500">*</span></label>
              <input
                className={inputClass}
                value={form.title}
                onChange={(e) => setField('title', e.target.value)}
                placeholder="例：【AI生成】癒やしのナースさん Vol.1"
              />
            </div>
            <div>
              <label className={labelClass}>シリーズ名</label>
              <input
                className={inputClass}
                value={form.seriesName}
                onChange={(e) => setField('seriesName', e.target.value)}
                placeholder="例：癒やしシリーズ"
              />
            </div>
            <div>
              <label className={labelClass}>作品タイプ</label>
              <select className={inputClass} value={form.type} onChange={(e) => setField('type', e.target.value as WorkType)}>
                {(Object.keys(WORK_TYPE_LABELS) as WorkType[]).map((t) => (
                  <option key={t} value={t}>{WORK_TYPE_LABELS[t]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>テーマ</label>
              <input
                className={inputClass}
                value={form.theme}
                onChange={(e) => setField('theme', e.target.value)}
                placeholder="例：ナース風・癒やし"
              />
            </div>
            <div>
              <label className={labelClass}>制作ステータス</label>
              <select className={inputClass} value={form.status} onChange={(e) => setField('status', e.target.value as WorkStatus)}>
                {(Object.keys(WORK_STATUS_LABELS) as WorkStatus[]).map((s) => (
                  <option key={s} value={s}>{WORK_STATUS_LABELS[s]}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* キャラクター情報 */}
        <div className={sectionClass}>
          <h2 className="text-sm font-bold text-surface-700 uppercase tracking-wide">キャラクター情報</h2>
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 text-xs text-amber-700 mb-3">
            ⚠️ 登場するすべてのキャラクターは18歳以上の架空の成人として設定してください
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>キャラクター名</label>
              <input
                className={inputClass}
                value={form.characterName}
                onChange={(e) => setField('characterName', e.target.value)}
                placeholder="例：白石 ゆか"
              />
            </div>
            <div>
              <label className={labelClass}>
                キャラクター年齢設定 <span className="text-red-500">*</span>
                <span className="ml-2 text-xs font-normal text-surface-400">（18歳以上必須）</span>
              </label>
              <input
                type="number"
                min={18}
                max={99}
                className={`${inputClass} ${form.characterAge < 18 ? 'border-red-400 ring-red-400' : ''}`}
                value={form.characterAge}
                onChange={(e) => setField('characterAge', Number(e.target.value))}
              />
              {form.characterAge < 18 && (
                <p className="text-xs text-red-500 mt-1">年齢は18歳以上にしてください</p>
              )}
            </div>
          </div>
        </div>

        {/* 販売情報 */}
        <div className={sectionClass}>
          <h2 className="text-sm font-bold text-surface-700 uppercase tracking-wide">販売情報</h2>
          <div>
            <label className={labelClass}>販売先 <span className="text-red-500">*</span></label>
            <div className="flex gap-3">
              {(Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => (
                <label key={p} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.platforms.includes(p)}
                    onChange={() => togglePlatform(p)}
                    className="w-4 h-4 rounded text-primary-600"
                  />
                  <span className="text-sm text-surface-700">{PLATFORM_LABELS[p]}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>予定価格（円）</label>
              <input
                type="number"
                min={0}
                className={inputClass}
                value={form.plannedPrice}
                onChange={(e) => setField('plannedPrice', Number(e.target.value))}
              />
            </div>
            <div>
              <label className={labelClass}>画像枚数 / ページ数</label>
              <input
                type="number"
                min={0}
                className={inputClass}
                value={form.imageCount}
                onChange={(e) => setField('imageCount', Number(e.target.value))}
              />
            </div>
            <div>
              <label className={labelClass}>公開日</label>
              <input
                type="date"
                className={inputClass}
                value={form.publishDate}
                onChange={(e) => setField('publishDate', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* コンテンツ */}
        <div className={sectionClass}>
          <h2 className="text-sm font-bold text-surface-700 uppercase tracking-wide">コンテンツ情報</h2>
          <div>
            <label className={labelClass}>商品説明文</label>
            <textarea
              rows={4}
              className={inputClass}
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="作品の魅力・収録内容を記載してください"
            />
          </div>
          <div>
            <label className={labelClass}>注意書き</label>
            <textarea
              rows={2}
              className={inputClass}
              value={form.warnings}
              onChange={(e) => setField('warnings', e.target.value)}
              placeholder="例：AI生成作品です。登場するキャラクターは18歳以上の架空の成人です。"
            />
          </div>
          <div>
            <label className={labelClass}>制作メモ（非公開）</label>
            <textarea
              rows={2}
              className={inputClass}
              value={form.notes}
              onChange={(e) => setField('notes', e.target.value)}
              placeholder="自分用のメモ、今後の改善点など"
            />
          </div>
          <div>
            <label className={labelClass}>売上メモ</label>
            <textarea
              rows={2}
              className={inputClass}
              value={form.salesMemo}
              onChange={(e) => setField('salesMemo', e.target.value)}
              placeholder="売上の記録、反応など"
            />
          </div>
        </div>

        {/* 規約チェックリスト */}
        <div className={sectionClass}>
          <h2 className="text-sm font-bold text-surface-700 uppercase tracking-wide">規約チェックリスト</h2>
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 text-xs text-amber-700 mb-3">
            ⚠️ 各販売先の最新規約を必ず確認してください。すべての項目にチェックが入るまで「公開準備完了」にはなりません。
          </div>
          <div className="space-y-2.5">
            {(Object.keys(COMPLIANCE_LABELS) as (keyof ComplianceChecklist)[]).map((key) => (
              <label key={key} className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={form.compliance[key]}
                  onChange={(e) => setCompliance(key, e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded text-primary-600 flex-shrink-0"
                />
                <span className="text-sm text-surface-700 group-hover:text-surface-900">
                  {COMPLIANCE_LABELS[key]}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 justify-end pb-4">
          <Button variant="secondary" type="button" onClick={() => navigate('/works')}>
            キャンセル
          </Button>
          <Button variant="primary" type="submit">
            {existing ? '変更を保存' : '作品を登録'}
          </Button>
        </div>
      </form>
    </div>
  );
}
