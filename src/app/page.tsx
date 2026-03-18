"use client";

import { motion } from "framer-motion";
import FadeIn from "@/components/FadeIn";
import DiagnosticSurvey from "@/components/DiagnosticSurvey";
import PricingCalculator from "@/components/PricingCalculator";
import { useState } from "react";
import BookingModal from "@/components/BookingModal";

const problems = [
  {
    icon: "⏰",
    text: "毎日、雑務に追われて本業に集中できない",
    desc: "請求書作成、メール返信、スケジュール調整…気づけば1日が終わっている。そんな日々に心当たりはありませんか？",
  },
  {
    icon: "📋",
    text: "同じ作業を何度も手作業で繰り返している",
    desc: "コピペ、転記、手入力。「これ自動化できるのでは？」と思いつつ、やり方が分からないまま放置していませんか？",
  },
  {
    icon: "💸",
    text: "売上は増えたのに、利益が残らない",
    desc: "忙しいのにお金が残らない。それは「仕組み」がないまま、体力だけで回している証拠です。",
  },
  {
    icon: "😩",
    text: "休みたいのに、自分が止まると全てが止まる",
    desc: "フリーランスの最大の弱点。あなたが倒れたら事業も止まる。その恐怖から解放されたくないですか？",
  },
];

const features = [
  {
    icon: "🔍",
    title: "現状の業務を\n徹底的に可視化",
    desc: "あなたの1週間の業務を全て洗い出し、「やるべき仕事」と「仕組みに任せる仕事」を明確に分類します。",
  },
  {
    icon: "⚡",
    title: "自動化ツールの\n選定・導入サポート",
    desc: "Notion、Zapier、ChatGPT…最適なツールを選定し、あなたの業務フローに合わせてカスタマイズ・導入します。",
  },
  {
    icon: "📈",
    title: "月10時間以上の\n時間創出を保証",
    desc: "導入後の効果測定まで徹底サポート。平均して月10〜20時間の業務時間削減を実現しています。",
  },
];

const steps = [
  {
    num: "01",
    title: "無料ヒアリング",
    desc: "あなたの業務内容・課題・目標を60分かけてじっくり伺います。現状の非効率ポイントを一緒に洗い出します。",
  },
  {
    num: "02",
    title: "業務分析・改善プラン設計",
    desc: "ヒアリング内容をもとに、業務フローを可視化。自動化・外注化・廃止の3つの観点で改善プランを作成します。",
  },
  {
    num: "03",
    title: "ツール導入・仕組み構築",
    desc: "改善プランに沿って、ツールの導入設定やテンプレート作成を代行。あなたは本業に集中するだけです。",
  },
  {
    num: "04",
    title: "運用サポート・効果測定",
    desc: "導入後も定期的に効果を測定し、さらなる改善を提案。定着するまで伴走します。",
  },
];

const testimonials = [
  {
    name: "田中 美咲",
    role: "Webデザイナー / フリーランス歴5年",
    stars: 5,
    comment:
      "毎月20時間かけていた請求・経理業務が、ほぼゼロに。空いた時間でデザインの勉強ができるようになり、単価も上がりました。",
    result: "月20時間削減",
  },
  {
    name: "佐藤 健一",
    role: "動画クリエイター / フリーランス歴3年",
    stars: 5,
    comment:
      "クライアント対応のテンプレ化と自動リマインドで、やり取りのストレスが激減。制作に集中できる環境が手に入りました。",
    result: "対応工数70%削減",
  },
  {
    name: "山田 あゆみ",
    role: "パーソナルトレーナー / 独立2年目",
    stars: 5,
    comment:
      "予約管理、顧客カルテ、SNS投稿を全て仕組み化してもらいました。おかげで初めて「週休2日」を実現できました。",
    result: "週休2日を実現",
  },
];

const faqs = [
  {
    q: "料金シミュレーションの金額は正確ですか？",
    a: "シミュレーションはあくまで目安です。各業務カテゴリごとに固定料金を設定しており、選択した業務の合計が表示されます。実際の金額は無料相談でのヒアリング後に確定します。",
  },
  {
    q: "複数の業務を同時に依頼するとお得になりますか？",
    a: "はい。ヒアリング・設計は全プラン共通で含まれているので、まとめて依頼するほどお得です。例えば「請求管理（¥50,000）」と「日程調整（¥40,000）」で合計¥90,000となり、個別に依頼するより効率的に進められます。",
  },
  {
    q: "全プランに含まれる「30日間の運用サポート」とは何ですか？",
    a: "ツール導入後30日間、操作方法の質問やトラブル対応をチャットで無制限にサポートします。「設定したけど使い方が分からない」「想定と違う動きをする」といった問題をその場で解決できます。",
  },
  {
    q: "シミュレーションにない業務も依頼できますか？",
    a: "もちろんです。シミュレーションに掲載している8カテゴリ以外にも、業務内容に応じて柔軟に対応可能です。まずは無料相談でお聞かせください。",
  },
  {
    q: "追加料金が発生することはありますか？",
    a: "お見積もり確定後の追加料金は発生しません。ただし、ヒアリング後に当初の想定より業務が複雑だった場合は、着手前にお見積もりを再提示しますのでご安心ください。",
  },
];

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < count ? "text-accent" : "text-muted"}>
          ★
        </span>
      ))}
    </div>
  );
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-card-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 md:p-6 text-left hover:bg-card/50 transition-colors"
      >
        <span className="font-bold text-sm md:text-base pr-4">{q}</span>
        <motion.span
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-accent text-2xl shrink-0"
        >
          +
        </motion.span>
      </button>
      <motion.div
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="overflow-hidden"
      >
        <p className="px-5 md:px-6 pb-5 md:pb-6 text-muted text-sm leading-relaxed">
          {a}
        </p>
      </motion.div>
    </div>
  );
}

export default function Home() {
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  return (
    <div className="overflow-x-hidden">
      {/* Fixed CTA */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ delay: 2, duration: 0.5 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 md:hidden"
      >
        <button
          onClick={() => setIsBookingOpen(true)}
          className="bg-accent text-background font-bold px-8 py-3 rounded-full shadow-lg animate-pulse-glow text-sm"
        >
          無料で相談する
        </button>
      </motion.div>

      {/* Hero */}
      <section className="hero-gradient min-h-screen flex items-center justify-center relative px-4">
        <div className="max-w-4xl mx-auto text-center">
          <FadeIn>
            <p className="text-accent font-bold tracking-widest text-sm md:text-base mb-4">
              FREELANCE EFFICIENCY SERVICE
            </p>
          </FadeIn>
          <FadeIn delay={0.2}>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black leading-tight mb-6">
              その<span className="gradient-text">&quot;忙しい&quot;</span>、
              <br />
              仕組みで解決できます。
            </h1>
          </FadeIn>
          <FadeIn delay={0.4}>
            <p className="text-muted text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
              雑務に追われる毎日から解放されませんか？
              <br />
              フリーランス専門の業務効率化で、
              <br className="md:hidden" />
              あなたの時間と利益を最大化します。
            </p>
          </FadeIn>
          <FadeIn delay={0.6}>
            <a
              href="#diagnostic"
              className="inline-block bg-accent hover:bg-accent-hover text-background font-bold px-10 py-4 rounded-full text-lg transition-all hover:scale-105 animate-pulse-glow"
            >
              まず無料診断する
            </a>
          </FadeIn>
          <FadeIn delay={0.8}>
            <p className="text-muted text-xs mt-4">
              ※ 相談は完全無料・営業は一切しません
            </p>
          </FadeIn>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-muted text-2xl"
          >
            ↓
          </motion.div>
        </div>
      </section>

      {/* Problems */}
      <section className="py-20 md:py-32 px-4">
        <div className="max-w-5xl mx-auto">
          <FadeIn>
            <h2 className="text-3xl md:text-5xl font-black text-center mb-4">
              こんな<span className="gradient-text">悩み</span>、ありませんか？
            </h2>
            <p className="text-muted text-center mb-12 md:mb-16">
              一つでも当てはまるなら、あなたの業務には「仕組み化」の余地があります。
            </p>
          </FadeIn>
          <div className="grid md:grid-cols-2 gap-6">
            {problems.map((p, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <motion.div
                  whileHover={{ scale: 1.02, y: -4 }}
                  className="bg-card border border-card-border rounded-2xl p-6 md:p-8 h-full"
                >
                  <div className="text-3xl mb-3">{p.icon}</div>
                  <h3 className="font-bold text-lg mb-2">{p.text}</h3>
                  <p className="text-muted text-sm leading-relaxed">{p.desc}</p>
                </motion.div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Solution */}
      <section className="py-20 md:py-32 px-4 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent/5 to-transparent" />
        <div className="max-w-4xl mx-auto text-center relative">
          <FadeIn>
            <p className="text-accent font-bold tracking-widest text-sm mb-4">
              SOLUTION
            </p>
            <h2 className="text-3xl md:text-5xl font-black mb-8">
              <span className="gradient-text">業務効率化</span>で
              <br />
              本業に集中できる毎日を
            </h2>
          </FadeIn>
          <FadeIn delay={0.2}>
            <div className="bg-card border border-card-border rounded-3xl p-8 md:p-12">
              <p className="text-lg md:text-xl leading-loose text-foreground/90">
                あなたがやるべきは、
                <strong className="text-accent">価値を生む仕事</strong>だけ。
                <br className="hidden md:block" />
                それ以外は、
                <strong className="text-accent">仕組み</strong>に任せましょう。
              </p>
              <div className="mt-8 grid md:grid-cols-3 gap-6">
                {[
                  { num: "月15h+", label: "平均業務時間削減" },
                  { num: "93%", label: "顧客満足度" },
                  { num: "200+", label: "フリーランス支援実績" },
                ].map((stat, i) => (
                  <FadeIn key={i} delay={0.3 + i * 0.1}>
                    <div className="text-center">
                      <div className="text-3xl md:text-4xl font-black gradient-text">
                        {stat.num}
                      </div>
                      <div className="text-muted text-sm mt-1">{stat.label}</div>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 md:py-32 px-4">
        <div className="max-w-5xl mx-auto">
          <FadeIn>
            <p className="text-accent font-bold tracking-widest text-sm text-center mb-4">
              FEATURES
            </p>
            <h2 className="text-3xl md:text-5xl font-black text-center mb-12 md:mb-16">
              選ばれる<span className="gradient-text">3つの理由</span>
            </h2>
          </FadeIn>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <FadeIn key={i} delay={i * 0.15}>
                <motion.div
                  whileHover={{ scale: 1.03, y: -6 }}
                  className="bg-card border border-card-border rounded-2xl p-8 text-center h-full flex flex-col"
                >
                  <div className="text-5xl mb-4">{f.icon}</div>
                  <h3 className="font-bold text-lg mb-3 whitespace-pre-line">
                    {f.title}
                  </h3>
                  <p className="text-muted text-sm leading-relaxed flex-1">
                    {f.desc}
                  </p>
                </motion.div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Before/After */}
      <section className="py-20 md:py-32 px-4 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent/5 to-transparent" />
        <div className="max-w-4xl mx-auto relative">
          <FadeIn>
            <p className="text-accent font-bold tracking-widest text-sm text-center mb-4">
              BEFORE → AFTER
            </p>
            <h2 className="text-3xl md:text-5xl font-black text-center mb-12 md:mb-16">
              導入で<span className="gradient-text">こう変わる</span>
            </h2>
          </FadeIn>
          <div className="grid md:grid-cols-2 gap-6">
            <FadeIn direction="left">
              <div className="bg-card border border-red-500/20 rounded-2xl p-6 md:p-8 h-full">
                <div className="text-red-400 font-bold text-sm mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-400" />
                  BEFORE — 効率化前
                </div>
                <ul className="space-y-4 text-sm">
                  {[
                    "毎朝メールチェックと返信で1時間消える",
                    "請求書を毎月手作業で作成している",
                    "予約・日程調整のやり取りが5往復以上",
                    "同じ質問に何度も同じ回答を書いている",
                    "確定申告前に領収書の山と格闘する",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="text-red-400 shrink-0 mt-0.5">✕</span>
                      <span className="text-muted leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </FadeIn>
            <FadeIn direction="right">
              <div className="bg-card border border-green-500/20 rounded-2xl p-6 md:p-8 h-full">
                <div className="text-green-400 font-bold text-sm mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-400" />
                  AFTER — 効率化後
                </div>
                <ul className="space-y-4 text-sm">
                  {[
                    "メールは自動分類＆テンプレで即返信",
                    "請求書は毎月自動生成・自動送付",
                    "予約は専用リンクから自動確定",
                    "FAQ・テンプレートで回答を自動化",
                    "経費は撮影するだけで自動仕分け",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="text-green-400 shrink-0 mt-0.5">✓</span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="py-20 md:py-32 px-4">
        <div className="max-w-4xl mx-auto">
          <FadeIn>
            <p className="text-accent font-bold tracking-widest text-sm text-center mb-4">
              FLOW
            </p>
            <h2 className="text-3xl md:text-5xl font-black text-center mb-12 md:mb-16">
              ご利用の<span className="gradient-text">流れ</span>
            </h2>
          </FadeIn>
          <div className="space-y-6">
            {steps.map((s, i) => (
              <FadeIn key={i} delay={i * 0.15} direction="left">
                <div className="bg-card border border-card-border rounded-2xl p-6 md:p-8 flex items-start gap-6">
                  <div className="text-4xl md:text-5xl font-black gradient-text shrink-0">
                    {s.num}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg md:text-xl mb-2">
                      {s.title}
                    </h3>
                    <p className="text-muted text-sm leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 md:py-32 px-4">
        <div className="max-w-5xl mx-auto">
          <FadeIn>
            <p className="text-accent font-bold tracking-widest text-sm text-center mb-4">
              VOICE
            </p>
            <h2 className="text-3xl md:text-5xl font-black text-center mb-12 md:mb-16">
              お客様の<span className="gradient-text">声</span>
            </h2>
          </FadeIn>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <FadeIn key={i} delay={i * 0.15}>
                <div className="bg-card border border-card-border rounded-2xl p-6 md:p-8 h-full flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <StarRating count={t.stars} />
                    <span className="text-xs font-bold text-accent bg-accent/10 px-3 py-1 rounded-full">
                      {t.result}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed mt-2 flex-1">
                    &ldquo;{t.comment}&rdquo;
                  </p>
                  <div className="mt-4 pt-4 border-t border-card-border">
                    <p className="font-bold text-sm">{t.name}</p>
                    <p className="text-muted text-xs">{t.role}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Diagnostic Survey */}
      <DiagnosticSurvey onBooking={() => setIsBookingOpen(true)} />

      {/* Pricing */}
      <PricingCalculator onBooking={() => setIsBookingOpen(true)} />

      {/* FAQ */}
      <section className="py-20 md:py-32 px-4">
        <div className="max-w-3xl mx-auto">
          <FadeIn>
            <p className="text-accent font-bold tracking-widest text-sm text-center mb-4">
              FAQ
            </p>
            <h2 className="text-3xl md:text-5xl font-black text-center mb-12 md:mb-16">
              よくある<span className="gradient-text">質問</span>
            </h2>
          </FadeIn>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <FAQItem q={faq.q} a={faq.a} />
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section id="cta" className="py-20 md:py-32 px-4 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent/5 to-transparent" />
        <div className="max-w-3xl mx-auto text-center relative">
          <FadeIn>
            <h2 className="text-3xl md:text-5xl font-black mb-6">
              <span className="gradient-text">&quot;忙しい&quot;</span>を卒業して
              <br />
              本業に集中しませんか？
            </h2>
            <p className="text-muted mb-10 leading-relaxed">
              まずは60分の無料ヒアリングで、あなたの業務の「もったいない」を見つけます。
              <br />
              無理な営業は一切いたしません。お気軽にご相談ください。
            </p>
          </FadeIn>
          <FadeIn delay={0.2}>
            <motion.button
              onClick={() => setIsBookingOpen(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              className="inline-block bg-accent hover:bg-accent-hover text-background font-bold px-12 py-5 rounded-full text-lg transition-colors animate-pulse-glow"
            >
              無料相談を予約する
            </motion.button>
            <p className="text-muted text-xs mt-4">
              ※ Googleカレンダーから空き日程を選べます
            </p>
          </FadeIn>
        </div>
      </section>

      {/* Booking Modal */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-card-border py-8 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-bold text-lg gradient-text">業務効率化</p>
          <p className="text-muted text-xs">
            © 2026 業務効率化 All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
