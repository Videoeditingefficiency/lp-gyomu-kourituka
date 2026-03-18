"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import FadeIn from "./FadeIn";

interface Question {
  id: number;
  text: string;
  options: { label: string; score: number }[];
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "請求書・見積書の作成にどれくらい時間がかかっていますか？",
    options: [
      { label: "毎回ゼロから作成している（1時間以上）", score: 1 },
      { label: "テンプレはあるが手入力が多い（30分〜1時間）", score: 2 },
      { label: "ほぼテンプレ化できている（15分以内）", score: 3 },
      { label: "自動生成・自動送付の仕組みがある", score: 4 },
    ],
  },
  {
    id: 2,
    text: "顧客とのやり取り（日程調整・進捗報告など）はどう管理していますか？",
    options: [
      { label: "全てメールやLINEで都度対応している", score: 1 },
      { label: "スプレッドシート等で管理しているが手動更新", score: 2 },
      { label: "タスク管理ツールで一元管理している", score: 3 },
      { label: "自動リマインド・ステータス更新の仕組みがある", score: 4 },
    ],
  },
  {
    id: 3,
    text: "同じ内容の説明や回答を何度もしていると感じますか？",
    options: [
      { label: "毎回ゼロから書いている", score: 1 },
      { label: "過去のメールをコピペして使い回すことが多い", score: 2 },
      { label: "テンプレートを用意している", score: 3 },
      { label: "FAQ・自動返信・チャットボットで対応済み", score: 4 },
    ],
  },
  {
    id: 4,
    text: "経費管理・確定申告の準備はどうしていますか？",
    options: [
      { label: "年末にまとめてレシートを整理する", score: 1 },
      { label: "Excelで手入力している", score: 2 },
      { label: "会計ソフトは使っているが手動連携", score: 3 },
      { label: "口座・カード連携で自動仕分けしている", score: 4 },
    ],
  },
  {
    id: 5,
    text: "1週間のうち「雑務」に使っている時間はどれくらいですか？",
    options: [
      { label: "半分以上（20時間+）", score: 1 },
      { label: "3割くらい（10〜20時間）", score: 2 },
      { label: "2割以下（5〜10時間）", score: 3 },
      { label: "ほぼゼロ（仕組みで回っている）", score: 4 },
    ],
  },
];

interface DiagnosticResult {
  level: string;
  color: string;
  title: string;
  description: string;
  advice: string[];
}

function getResult(score: number): DiagnosticResult {
  if (score <= 8) {
    return {
      level: "要改善",
      color: "#ff6b6b",
      title: "月20時間以上を無駄にしている可能性があります",
      description:
        "業務の多くが手作業で、本来やるべき仕事に集中できていない状態です。仕組み化するだけで、あなたの働き方は劇的に変わります。",
      advice: [
        "まず請求・経理の自動化から始めましょう（効果が大きい）",
        "よく使う文面はテンプレート化して即座に使える状態にしましょう",
        "日程調整ツールを導入し、やり取りの往復を減らしましょう",
      ],
    };
  }
  if (score <= 13) {
    return {
      level: "改善の余地あり",
      color: "#ffa94d",
      title: "あと少しの仕組み化で大きく変わります",
      description:
        "基本的な効率化はできていますが、まだ手作業が残っている領域があります。ここを自動化すれば、月10時間以上の時間が生まれます。",
      advice: [
        "顧客管理と進捗管理をツールで一元化しましょう",
        "繰り返し作業をZapierなどで自動連携しましょう",
        "ワークフロー全体を見直し、ボトルネックを特定しましょう",
      ],
    };
  }
  return {
    level: "良好",
    color: "#51cf66",
    title: "素晴らしい効率化レベルです！",
    description:
      "業務の仕組み化がかなり進んでいます。ここからは、さらなる高度な自動化やチーム構築で、事業のスケールアップを目指しましょう。",
    advice: [
      "AI活用で意思決定のスピードをさらに上げましょう",
      "定型業務の外注化でレバレッジを効かせましょう",
      "蓄積したデータを活用した事業改善に取り組みましょう",
    ],
  };
}

export default function DiagnosticSurvey({ onBooking }: { onBooking?: () => void }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);

  const totalQuestions = QUESTIONS.length;
  const progress = showResult ? 100 : (currentStep / totalQuestions) * 100;

  const handleAnswer = (score: number) => {
    const newAnswers = [...answers, score];
    setAnswers(newAnswers);

    if (currentStep + 1 < totalQuestions) {
      setCurrentStep(currentStep + 1);
    } else {
      setShowResult(true);
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    setAnswers([]);
    setShowResult(false);
  };

  const totalScore = answers.reduce((a, b) => a + b, 0);
  const result = getResult(totalScore);

  return (
    <section className="py-20 md:py-32 px-4" id="diagnostic">
      <div className="max-w-3xl mx-auto">
        <FadeIn>
          <p className="text-accent font-bold tracking-widest text-sm text-center mb-4">
            DIAGNOSTIC
          </p>
          <h2 className="text-3xl md:text-5xl font-black text-center mb-4">
            あなたの<span className="gradient-text">業務効率</span>を
            <br />
            無料診断
          </h2>
          <p className="text-muted text-center mb-12 md:mb-16 text-sm">
            5つの質問に答えるだけ。約1分で改善ポイントが分かります。
          </p>
        </FadeIn>

        <FadeIn delay={0.2}>
          <div className="bg-card border border-card-border rounded-3xl p-6 md:p-10 relative overflow-hidden">
            <div className="mb-8">
              <div className="flex justify-between text-xs text-muted mb-2">
                <span>
                  {showResult
                    ? "診断完了"
                    : `質問 ${currentStep + 1} / ${totalQuestions}`}
                </span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-2 bg-background rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-accent rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              {!showResult ? (
                <motion.div
                  key={`q-${currentStep}`}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.3 }}
                >
                  <h3 className="text-lg md:text-xl font-bold mb-6">
                    <span className="text-accent mr-2">
                      Q{currentStep + 1}.
                    </span>
                    {QUESTIONS[currentStep].text}
                  </h3>
                  <div className="space-y-3">
                    {QUESTIONS[currentStep].options.map((option, i) => (
                      <motion.button
                        key={i}
                        whileHover={{ scale: 1.02, x: 4 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleAnswer(option.score)}
                        className="w-full text-left p-4 md:p-5 rounded-xl border border-card-border hover:border-accent/50 hover:bg-accent/5 transition-colors flex items-center gap-4"
                      >
                        <span className="w-8 h-8 rounded-full border border-card-border flex items-center justify-center text-sm text-muted shrink-0">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span className="text-sm md:text-base">
                          {option.label}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="text-center mb-8">
                    <div
                      className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold mb-4"
                      style={{
                        backgroundColor: `${result.color}20`,
                        color: result.color,
                      }}
                    >
                      {result.level}
                    </div>
                    <div className="relative w-36 h-36 mx-auto mb-4">
                      <svg
                        className="w-full h-full -rotate-90"
                        viewBox="0 0 120 120"
                      >
                        <circle
                          cx="60"
                          cy="60"
                          r="52"
                          fill="none"
                          stroke="currentColor"
                          className="text-card-border"
                          strokeWidth="8"
                        />
                        <motion.circle
                          cx="60"
                          cy="60"
                          r="52"
                          fill="none"
                          strokeWidth="8"
                          strokeLinecap="round"
                          stroke={result.color}
                          strokeDasharray={`${2 * Math.PI * 52}`}
                          initial={{ strokeDashoffset: 2 * Math.PI * 52 }}
                          animate={{
                            strokeDashoffset:
                              2 * Math.PI * 52 * (1 - totalScore / 20),
                          }}
                          transition={{
                            duration: 1,
                            delay: 0.3,
                            ease: "easeOut",
                          }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <motion.span
                          className="text-3xl font-black"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.5 }}
                          style={{ color: result.color }}
                        >
                          {totalScore}
                        </motion.span>
                        <span className="text-xs text-muted">/ 20点</span>
                      </div>
                    </div>
                    <h3 className="text-xl md:text-2xl font-black mb-2">
                      {result.title}
                    </h3>
                    <p className="text-muted text-sm leading-relaxed max-w-md mx-auto">
                      {result.description}
                    </p>
                  </div>

                  <div className="bg-background rounded-2xl p-5 md:p-6 mb-8">
                    <h4 className="font-bold text-sm mb-4 text-accent">
                      改善アドバイス
                    </h4>
                    <ul className="space-y-3">
                      {result.advice.map((a, i) => (
                        <motion.li
                          key={i}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.8 + i * 0.15 }}
                          className="flex items-start gap-3 text-sm"
                        >
                          <span className="text-accent mt-0.5 shrink-0">▸</span>
                          <span className="leading-relaxed">{a}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>

                  <div className="text-center">
                    <p className="text-sm mb-4">
                      あなたに最適な効率化プランを
                      <strong className="text-accent">無料</strong>
                      でご提案します
                    </p>
                    <motion.button
                      onClick={onBooking}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.98 }}
                      className="inline-block bg-accent hover:bg-accent-hover text-background font-bold px-10 py-4 rounded-full text-base transition-colors animate-pulse-glow"
                    >
                      無料で改善相談する
                    </motion.button>
                    <button
                      onClick={handleReset}
                      className="block mx-auto mt-4 text-muted text-xs hover:text-foreground transition-colors"
                    >
                      もう一度診断する
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
