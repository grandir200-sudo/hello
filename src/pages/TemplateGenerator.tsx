import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Copy, Check, RefreshCw, FileText } from 'lucide-react';
import useStore from '../store/useStore';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  generateFanzaDescription,
  generateDlsiteDescription,
  generatePatreonPost,
  generateSnsPost,
} from '../utils/templates';
import { PLATFORM_LABELS } from '../types';

type TemplateTab = 'fanza' | 'dlsite' | 'patreon' | 'sns';

const TAB_LABELS: Record<TemplateTab, string> = {
  fanza: 'FANZA同人',
  dlsite: 'DLsite',
  patreon: 'Patreon',
  sns: 'SNS告知',
};

export function TemplateGenerator() {
  const { works, saveTemplateOutput, templateOutputs } = useStore();
  const [searchParams] = useSearchParams();
  const initialWorkId = searchParams.get('workId') ?? (works[0]?.id ?? '');

  const [selectedWorkId, setSelectedWorkId] = useState(initialWorkId);
  const [activeTab, setActiveTab] = useState<TemplateTab>('fanza');
  const [copiedTab, setCopiedTab] = useState<TemplateTab | null>(null);

  const selectedWork = works.find((w) => w.id === selectedWorkId);
  const existingOutput = templateOutputs.find((t) => t.workId === selectedWorkId);

  function getTemplate(tab: TemplateTab): string {
    if (!selectedWork) return '';
    switch (tab) {
      case 'fanza': return generateFanzaDescription(selectedWork);
      case 'dlsite': return generateDlsiteDescription(selectedWork);
      case 'patreon': return generatePatreonPost(selectedWork);
      case 'sns': return generateSnsPost(selectedWork);
    }
  }

  function handleCopy(tab: TemplateTab) {
    const text = getTemplate(tab);
    navigator.clipboard.writeText(text).then(() => {
      setCopiedTab(tab);
      setTimeout(() => setCopiedTab(null), 2000);
    });
  }

  function handleSave() {
    if (!selectedWork) return;
    saveTemplateOutput({
      workId: selectedWork.id,
      fanzaDescription: generateFanzaDescription(selectedWork),
      dlsiteDescription: generateDlsiteDescription(selectedWork),
      patreonPost: generatePatreonPost(selectedWork),
      snsPost: generateSnsPost(selectedWork),
    });
  }

  const currentTemplate = getTemplate(activeTab);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">商品説明文テンプレート</h1>
        <p className="text-surface-500 text-sm mt-0.5">作品情報から各プラットフォーム向けのテンプレートを生成します</p>
      </div>

      {/* Warning */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <p className="text-xs text-amber-700">
          ⚠️ 生成されるテンプレートは雛形です。各プラットフォームの最新規約に従って内容を必ず確認・調整してください。
          AI生成作品の明示、成人向けコンテンツの注意書きは各販売先の規約を必ず確認してください。
        </p>
      </div>

      {works.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <FileText size={32} className="text-surface-300 mx-auto mb-3" />
            <p className="text-surface-400">作品を先に登録してください</p>
          </div>
        </Card>
      ) : (
        <>
          {/* Work Selector */}
          <Card>
            <CardHeader title="対象作品を選択" />
            <div className="space-y-2">
              {works.map((work) => (
                <label key={work.id} className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border transition-colors
                  ${selectedWorkId === work.id
                    ? 'border-primary-300 bg-primary-50'
                    : 'border-surface-200 hover:border-surface-300 hover:bg-surface-50'
                  }`}>
                  <input
                    type="radio"
                    name="workId"
                    value={work.id}
                    checked={selectedWorkId === work.id}
                    onChange={() => setSelectedWorkId(work.id)}
                    className="text-primary-600"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-800 truncate">{work.title}</p>
                    <div className="flex gap-2 mt-0.5">
                      {work.platforms.map((p) => (
                        <Badge key={p} variant="info" size="sm">{PLATFORM_LABELS[p]}</Badge>
                      ))}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </Card>

          {selectedWork && (
            <>
              {/* Tabs */}
              <div className="flex gap-1 bg-surface-100 rounded-lg p-1 flex-wrap">
                {(Object.keys(TAB_LABELS) as TemplateTab[]).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-1.5 text-sm rounded-md font-medium transition-colors flex-1
                      ${activeTab === tab
                        ? 'bg-white text-surface-900 shadow-sm'
                        : 'text-surface-500 hover:text-surface-700'
                      }`}
                  >
                    {TAB_LABELS[tab]}
                  </button>
                ))}
              </div>

              {/* Template Output */}
              <Card>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-surface-700">{TAB_LABELS[activeTab]} 用テンプレート</h3>
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => handleCopy(activeTab)}>
                      {copiedTab === activeTab ? <><Check size={13} /> コピー済み</> : <><Copy size={13} /> コピー</>}
                    </Button>
                  </div>
                </div>
                <pre className="text-sm text-surface-700 whitespace-pre-wrap font-sans bg-surface-50 rounded-lg p-4 leading-relaxed border border-surface-200">
                  {currentTemplate}
                </pre>
              </Card>

              {/* Save & Generate All */}
              <div className="flex items-center gap-3">
                <Button variant="primary" onClick={handleSave}>
                  <RefreshCw size={14} /> すべてのテンプレートを保存
                </Button>
                {existingOutput && (
                  <span className="text-xs text-surface-400">
                    最終保存: {new Date(existingOutput.generatedAt).toLocaleString('ja-JP')}
                  </span>
                )}
              </div>

              {/* All Templates at once */}
              {existingOutput && (
                <Card>
                  <CardHeader title="保存済みテンプレート（全プラットフォーム）" />
                  <div className="space-y-4">
                    {([
                      { key: 'fanzaDescription', label: 'FANZA同人' },
                      { key: 'dlsiteDescription', label: 'DLsite' },
                      { key: 'patreonPost', label: 'Patreon' },
                      { key: 'snsPost', label: 'SNS告知' },
                    ] as const).map(({ key, label }) => (
                      <div key={key}>
                        <div className="flex items-center justify-between mb-1.5">
                          <p className="text-xs font-semibold text-surface-600">{label}</p>
                          <button
                            onClick={() => navigator.clipboard.writeText(existingOutput[key])}
                            className="text-xs text-primary-600 hover:underline flex items-center gap-1"
                          >
                            <Copy size={11} /> コピー
                          </button>
                        </div>
                        <pre className="text-xs text-surface-600 whitespace-pre-wrap font-sans bg-surface-50 rounded-lg p-3 leading-relaxed border border-surface-200 max-h-40 overflow-y-auto">
                          {existingOutput[key]}
                        </pre>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
