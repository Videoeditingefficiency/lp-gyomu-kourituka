"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import FadeIn from "./FadeIn";

interface TaskCategory {
  id: string;
  icon: string;
  name: string;
  description: string;
  price: number;
  analysis: string;
}

const TASK_CATEGORIES: TaskCategory[] = [
  {
    id: "invoicing",
    icon: "🧾",
    name: "請求・見積管理",
    description: "請求書・見積書の作成・送付を自動化",
    price: 50000,
    analysis:
      "請求・見積管理の効率化プランを分析しました。\n\n【現状の課題】\n毎月の請求書作成に平均2〜3時間、見積書は案件ごとに30分以上かかっているケースが多いです。手入力によるミスや送付忘れも発生しやすい領域です。\n\n【改善提案】\n1. freee・マネーフォワード等の会計ソフトと連携し、請求書を自動生成する仕組みを構築します\n2. 見積書のテンプレートを5パターン用意し、項目選択だけで完成する状態にします\n3. 入金確認の自動チェックと未入金アラートを設定します\n\n【期待効果】\n月あたり約5〜8時間の削減が見込めます。ミスや送付漏れもゼロに近づきます。",
  },
  {
    id: "accounting",
    icon: "💰",
    name: "経理・確定申告",
    description: "経費管理・帳簿付けを仕組み化",
    price: 80000,
    analysis:
      "経理・確定申告の効率化プランを分析しました。\n\n【現状の課題】\n領収書の手入力、仕分け作業、確定申告前の書類整理に膨大な時間を取られています。特に年末〜3月は本業に支障が出るレベルで負担がかかります。\n\n【改善提案】\n1. クレジットカード・銀行口座をクラウド会計と自動連携し、手入力を排除します\n2. レシートはスマホ撮影→自動仕分けの仕組みを導入します\n3. 月次で自動レポートを生成し、確定申告時の作業を最小化します\n\n【期待効果】\n年間で約30〜40時間の削減。確定申告の準備が「3日→半日」に短縮されたケースもあります。",
  },
  {
    id: "scheduling",
    icon: "📅",
    name: "日程調整・予約管理",
    description: "予約・日程調整のやり取りをゼロに",
    price: 40000,
    analysis:
      "日程調整・予約管理の効率化プランを分析しました。\n\n【現状の課題】\n1件の日程調整に平均3〜5往復のメッセージが発生。月10件の打ち合わせがあれば、調整だけで2〜3時間を浪費しています。ダブルブッキングのリスクも常にあります。\n\n【改善提案】\n1. Calendly・TimeRex等の予約ツールを導入し、空き時間から直接予約できるリンクを発行します\n2. Googleカレンダーと双方向同期し、ダブルブッキングを完全に防止します\n3. 予約確定時の自動リマインドメール（前日・1時間前）を設定します\n\n【期待効果】\n日程調整のやり取りがほぼゼロに。月3〜5時間の削減と、顧客体験の向上が同時に実現します。",
  },
  {
    id: "client",
    icon: "💬",
    name: "顧客対応・コミュニケーション",
    description: "問い合わせ・進捗報告を効率化",
    price: 70000,
    analysis:
      "顧客対応・コミュニケーションの効率化プランを分析しました。\n\n【現状の課題】\n同じ質問への回答を何度も手入力している、進捗報告の作成に毎回時間がかかる、返信が遅れてクライアントの信頼を損ねるリスクがある。これらは多くのフリーランスが抱える課題です。\n\n【改善提案】\n1. よくある質問50パターンの回答テンプレートを作成し、ワンクリックで返信できる状態にします\n2. 進捗報告のテンプレートとNotionでの自動共有ページを構築します\n3. 初回問い合わせへの自動返信と、対応漏れアラートを設定します\n\n【期待効果】\n月あたり約8〜12時間の削減。返信速度も向上し、顧客満足度のアップにもつながります。",
  },
  {
    id: "crm",
    icon: "📇",
    name: "顧客・案件管理",
    description: "顧客情報と案件を一元管理",
    price: 60000,
    analysis:
      "顧客・案件管理の効率化プランを分析しました。\n\n【現状の課題】\n顧客情報がメール・LINE・スプレッドシートに分散し、「あの案件どこまで進んでたっけ？」と探す時間が発生。フォローアップ漏れによる機会損失も起きやすい状態です。\n\n【改善提案】\n1. Notion・HubSpot等で顧客データベースを構築し、全情報を一元管理します\n2. 案件のステータス（提案中→進行中→完了）を可視化するボードを作成します\n3. 完了後30日・90日での自動フォローアップリマインドを設定します\n\n【期待効果】\n情報を探す時間が月5〜8時間削減。フォローアップの自動化により、リピート率の向上も期待できます。",
  },
  {
    id: "content",
    icon: "📱",
    name: "SNS・コンテンツ運用",
    description: "投稿の作成・予約を効率化",
    price: 80000,
    analysis:
      "SNS・コンテンツ運用の効率化プランを分析しました。\n\n【現状の課題】\n「毎日投稿しなきゃ」というプレッシャーの中、ネタ出し→作成→投稿を毎回ゼロからやっている。分析もできておらず、効果が見えないまま時間だけが消費されています。\n\n【改善提案】\n1. 月次のコンテンツカレンダーを作成し、テーマをあらかじめ決めておく仕組みを構築します\n2. 投稿テンプレート（構成パターン5種）を用意し、作成時間を半分にします\n3. Buffer・Later等で予約投稿を設定し、週1回のまとめ作業で1週間分を完了させます\n\n【期待効果】\n毎日1時間→週2時間に圧縮。月あたり約15〜20時間の削減が可能です。",
  },
  {
    id: "documents",
    icon: "📄",
    name: "契約・書類管理",
    description: "契約書・NDAの作成・管理を効率化",
    price: 40000,
    analysis:
      "契約・書類管理の効率化プランを分析しました。\n\n【現状の課題】\n契約書を毎回Word等で手作業で修正している、NDAや業務委託契約書のテンプレがなく都度作成している、契約更新のタイミングを見落とすリスクがあります。\n\n【改善提案】\n1. 契約書・NDA・業務委託契約書のテンプレートを整備し、項目を埋めるだけで完成する状態にします\n2. クラウドサインやfreeeサイン等の電子契約サービスを導入し、郵送・押印の手間を排除します\n3. 契約期限の自動リマインドを設定し、更新漏れを防止します\n\n【期待効果】\n1件あたりの契約作業が60分→10分に短縮。月あたり3〜5時間の削減が見込めます。",
  },
  {
    id: "workflow",
    icon: "⚙️",
    name: "ワークフロー全体設計",
    description: "業務全体の流れを最適化・自動連携",
    price: 120000,
    analysis:
      "ワークフロー全体設計の効率化プランを分析しました。\n\n【現状の課題】\n個別のツールは導入しているが連携していない、作業の抜け漏れが発生する、全体の流れが属人的で自分しか把握していない。これでは部分最適にしかなりません。\n\n【改善提案】\n1. 業務全体を「集客→提案→契約→納品→請求→フォロー」のフローで可視化し、各工程のボトルネックを特定します\n2. Zapier・Make等でツール間の自動連携を構築（例: フォーム送信→Notion登録→Slack通知→カレンダー作成）\n3. 業務マニュアルを作成し、将来の外注化・チーム化にも対応できる体制を整えます\n\n【期待効果】\n全工程で月10〜15時間の削減。さらに、業務の属人化から脱却し「仕組みで回る事業」への第一歩を踏み出せます。",
  },
];

/** ヒアリング・設計の基本料金（無料） */
const BASE_PRICE = 0;
const TYPING_SPEED = 15;

function TypingText({ text, onComplete }: { text: string; onComplete?: () => void }) {
  const [displayed, setDisplayed] = useState("");
  const [isDone, setIsDone] = useState(false);
  const indexRef = useRef(0);

  useEffect(() => {
    setDisplayed("");
    indexRef.current = 0;
    setIsDone(false);

    const interval = setInterval(() => {
      if (indexRef.current < text.length) {
        setDisplayed(text.slice(0, indexRef.current + 1));
        indexRef.current++;
      } else {
        clearInterval(interval);
        setIsDone(true);
        onComplete?.();
      }
    }, TYPING_SPEED);

    return () => clearInterval(interval);
  }, [text, onComplete]);

  return (
    <div className="text-sm leading-relaxed whitespace-pre-wrap">
      {displayed.split("\n").map((line, i) => {
        const isBold = line.startsWith("【") && line.includes("】");
        const isNumbered = /^\d+\./.test(line.trim());
        return (
          <span key={i}>
            {i > 0 && <br />}
            {isBold ? (
              <strong className="text-accent">{line}</strong>
            ) : isNumbered ? (
              <span className="text-foreground/90">{line}</span>
            ) : (
              <span className="text-muted">{line}</span>
            )}
          </span>
        );
      })}
      {!isDone && (
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="text-accent"
        >
          ▋
        </motion.span>
      )}
    </div>
  );
}

export default function PricingCalculator({ onBooking }: { onBooking?: () => void }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const analysisRef = useRef<HTMLDivElement>(null);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleAnalyze = (id: string) => {
    setAnalyzingId(id);
    setShowAnalysis(false);
    setTimeout(() => {
      setShowAnalysis(true);
      setTimeout(() => {
        analysisRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    }, 600);
  };

  const selectedCategories = TASK_CATEGORIES.filter((c) => selected.has(c.id));
  const taskPrice = selectedCategories.reduce((sum, c) => sum + c.price, 0);
  const totalPrice = selected.size > 0 ? BASE_PRICE + taskPrice : 0;
  const analyzingCategory = TASK_CATEGORIES.find((c) => c.id === analyzingId);

  return (
    <section className="py-20 md:py-32 px-4" id="pricing">
      <div className="max-w-5xl mx-auto">
        <FadeIn>
          <p className="text-accent font-bold tracking-widest text-sm text-center mb-4">
            PRICING
          </p>
          <h2 className="text-3xl md:text-5xl font-black text-center mb-4">
            料金<span className="gradient-text">シミュレーション</span>
          </h2>
          <p className="text-muted text-center mb-12 md:mb-16 text-sm">
            効率化したい業務を選ぶと、お見積もりとAI改善提案が表示されます。
          </p>
        </FadeIn>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* 業務カテゴリ選択 */}
          <div className="lg:col-span-3">
            <FadeIn>
              <h3 className="font-bold mb-4 text-sm text-muted">
                効率化したい業務を選んでください（複数選択可）
              </h3>
            </FadeIn>
            <div className="grid sm:grid-cols-2 gap-3">
              {TASK_CATEGORIES.map((cat, i) => {
                const isSelected = selected.has(cat.id);
                return (
                  <FadeIn key={cat.id} delay={i * 0.05}>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => toggle(cat.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-all ${
                        isSelected
                          ? "border-accent bg-accent/10 shadow-[0_0_15px_rgba(232,168,56,0.1)]"
                          : "border-card-border bg-card hover:border-accent/30"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            isSelected
                              ? "border-accent bg-accent"
                              : "border-card-border"
                          }`}
                        >
                          {isSelected && (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="text-background text-xs font-bold"
                            >
                              ✓
                            </motion.span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-lg">{cat.icon}</span>
                            <span className="font-bold text-sm">{cat.name}</span>
                          </div>
                          <p className="text-muted text-xs leading-relaxed">
                            {cat.description}
                          </p>
                        </div>
                      </div>
                    </motion.button>
                  </FadeIn>
                );
              })}
            </div>
          </div>

          {/* 見積もり結果 */}
          <div className="lg:col-span-2">
            <FadeIn delay={0.2}>
              <div className="bg-card border border-card-border rounded-2xl p-6 md:p-8 sticky top-8">
                <h3 className="font-bold text-sm text-muted mb-6">お見積もり</h3>

                <AnimatePresence mode="wait">
                  {selected.size === 0 ? (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center py-8"
                    >
                      <p className="text-muted text-sm">
                        左の業務カテゴリを
                        <br />
                        選択してください
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                    >
                      {/* 選択した業務一覧 */}
                      <div className="space-y-2 mb-6">
                        {selectedCategories.map((cat) => (
                          <motion.div
                            key={cat.id}
                            layout
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                          >
                            <div className="flex items-center gap-2 text-sm">
                              <span>{cat.icon}</span>
                              <span>{cat.name}</span>
                            </div>
                            <button
                              onClick={() => handleAnalyze(cat.id)}
                              className={`text-xs mt-1 ml-7 transition-colors ${
                                analyzingId === cat.id
                                  ? "text-accent font-bold"
                                  : "text-accent/60 hover:text-accent"
                              }`}
                            >
                              {analyzingId === cat.id ? "▸ 分析中" : "▸ AI改善提案を見る"}
                            </button>
                          </motion.div>
                        ))}
                      </div>

                      {/* 合計 */}
                      <div className="bg-background rounded-xl p-5 mb-6">
                        <div>
                          <div className="flex items-end justify-between">
                            <span className="font-bold text-sm">合計金額</span>
                            <div className="text-right">
                              <motion.span
                                key={totalPrice}
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-2xl md:text-3xl font-black gradient-text"
                              >
                                ¥{totalPrice.toLocaleString()}
                              </motion.span>
                              <span className="text-muted text-xs ml-1">
                                （税込）
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* 含まれるもの */}
                      <div className="mb-6">
                        <p className="text-xs text-muted mb-2">
                          全プランに含まれるもの:
                        </p>
                        <ul className="space-y-1.5">
                          {[
                            "60分のヒアリング",
                            "業務フロー可視化レポート",
                            "ツール導入・初期設定",
                            "操作マニュアル作成",
                            "30日間の運用サポート",
                          ].map((item, i) => (
                            <li
                              key={i}
                              className="flex items-center gap-2 text-xs"
                            >
                              <span className="text-accent">✓</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        onClick={onBooking}
                        className="block w-full text-center bg-accent hover:bg-accent-hover text-background font-bold py-3 rounded-full text-sm transition-all hover:scale-105 animate-pulse-glow"
                      >
                        この内容で相談する
                      </button>
                      <p className="text-muted text-xs text-center mt-3">
                        ※ 最終金額はヒアリング後に確定します
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </FadeIn>
          </div>
        </div>

        {/* AI 改善提案パネル */}
        <AnimatePresence>
          {analyzingCategory && (
            <motion.div
              ref={analysisRef}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4 }}
              className="mt-10"
            >
              <div className="bg-card border border-accent/30 rounded-2xl p-6 md:p-8 max-w-3xl mx-auto">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                    <span className="text-sm">🤖</span>
                  </div>
                  <div>
                    <p className="font-bold text-sm">
                      AI 改善提案 — {analyzingCategory.icon} {analyzingCategory.name}
                    </p>
                    <p className="text-muted text-xs">業務効率化アドバイザー</p>
                  </div>
                </div>

                {!showAnalysis ? (
                  <div className="flex items-center gap-2 py-4">
                    <motion.div
                      className="flex gap-1"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{
                            duration: 0.8,
                            repeat: Infinity,
                            delay: i * 0.2,
                          }}
                          className="w-2 h-2 rounded-full bg-accent"
                        />
                      ))}
                    </motion.div>
                    <span className="text-muted text-sm">分析中...</span>
                  </div>
                ) : (
                  <TypingText
                    key={analyzingCategory.id}
                    text={analyzingCategory.analysis}
                  />
                )}

                {showAnalysis && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-6 pt-4 border-t border-card-border flex flex-col sm:flex-row items-center justify-between gap-4"
                  >
                    <p className="text-xs text-muted">
                      より詳しい分析は無料相談で行います
                    </p>
                    <button
                      onClick={onBooking}
                      className="shrink-0 bg-accent hover:bg-accent-hover text-background font-bold px-6 py-2.5 rounded-full text-sm transition-all hover:scale-105"
                    >
                      無料で相談する
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
