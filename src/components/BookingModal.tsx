"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface TimeSlot {
  start: string;
  end: string;
}

type Step = "date" | "time" | "form" | "confirm" | "done";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const WEEKDAY_LABELS = ["日", "月", "火", "水", "木", "金", "土"];

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekday = WEEKDAY_LABELS[date.getDay()];
  return `${month}/${day}（${weekday}）`;
}

function formatTime(isoStr: string): string {
  const date = new Date(isoStr);
  return date.toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tokyo",
  });
}

export default function BookingModal({ isOpen, onClose }: BookingModalProps) {
  const [step, setStep] = useState<Step>("date");
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [zoomUrl, setZoomUrl] = useState("");

  // モーダルを開いたときにリセット
  useEffect(() => {
    if (isOpen) {
      setStep("date");
      setSelectedDate("");
      setSelectedSlot(null);
      setName("");
      setEmail("");
      setMessage("");
      setError("");
      setSuccessMessage("");
      setZoomUrl("");
      fetchAvailableDates();
    }
  }, [isOpen]);

  const fetchAvailableDates = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/calendar/available");
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      // 当日を除外（タイムゾーン差のセーフガード）
      const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
      const filtered = (data.dates as string[]).filter((d) => d > today);
      setAvailableDates(filtered);
    } catch {
      setError("空き日程の取得に失敗しました。しばらくしてから再度お試しください。");
    } finally {
      setLoading(false);
    }
  };

  const fetchTimeSlots = useCallback(async (date: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/calendar/available?date=${date}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      if (data.slots.length === 0) {
        // 空きがない日はリストから除外して日付選択に戻す
        setAvailableDates((prev) => prev.filter((d) => d !== date));
        setStep("date");
        return;
      }
      setTimeSlots(data.slots);
    } catch {
      setError("空き時間の取得に失敗しました。");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    setStep("time");
    fetchTimeSlots(date);
  };

  const handleSlotSelect = (slot: TimeSlot) => {
    setSelectedSlot(slot);
    setStep("form");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;

    setStep("confirm");
  };

  const handleConfirm = async () => {
    if (!selectedSlot) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/calendar/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          message,
          startTime: selectedSlot.start,
          endTime: selectedSlot.end,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMessage(data.message);
      if (data.zoomUrl) setZoomUrl(data.zoomUrl);
      setStep("done");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "予約に失敗しました。再度お試しください。"
      );
      setStep("form");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        onClick={onClose}
      >
        {/* オーバーレイ */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

        {/* モーダル本体 */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="relative bg-[#0a0a0a] border border-card-border rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto shadow-2xl"
        >
          {/* ヘッダー */}
          <div className="sticky top-0 bg-[#0a0a0a]/95 backdrop-blur-sm border-b border-card-border p-5 flex items-center justify-between z-10">
            <div>
              <h3 className="font-bold text-lg">無料相談を予約</h3>
              <p className="text-muted text-xs mt-0.5">
                {step === "date" && "ご希望の日付を選択してください"}
                {step === "time" && "ご希望の時間帯を選択してください"}
                {step === "form" && "お客様情報を入力してください"}
                {step === "confirm" && "予約内容をご確認ください"}
                {step === "done" && "予約が完了しました"}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-muted hover:text-foreground transition-colors text-2xl leading-none p-1"
            >
              &times;
            </button>
          </div>

          {/* ステッププログレス */}
          {step !== "done" && (
            <div className="px-5 pt-4 flex items-center gap-2">
              {(["date", "time", "form", "confirm"] as const).map((s, i) => (
                <div key={s} className="flex items-center gap-2 flex-1">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      step === s
                        ? "bg-accent text-background"
                        : (["date", "time", "form", "confirm"] as const).indexOf(step) > i
                          ? "bg-accent/30 text-accent"
                          : "bg-card text-muted"
                    }`}
                  >
                    {i + 1}
                  </div>
                  {i < 3 && (
                    <div
                      className={`flex-1 h-0.5 ${
                        (["date", "time", "form", "confirm"] as const).indexOf(step) > i
                          ? "bg-accent/30"
                          : "bg-card-border"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* コンテンツ */}
          <div className="p-5">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4 text-red-400 text-sm">
                {error}
              </div>
            )}

            {loading && step !== "confirm" && (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
              </div>
            )}

            {/* Step 1: 日付選択 */}
            {step === "date" && !loading && (
              <div className="grid grid-cols-3 gap-3">
                {availableDates.length === 0 && !error && (
                  <p className="col-span-3 text-center text-muted py-8">
                    現在予約可能な日程がありません
                  </p>
                )}
                {availableDates.map((date) => (
                  <motion.button
                    key={date}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleDateSelect(date)}
                    className="bg-card border border-card-border hover:border-accent/50 rounded-xl p-4 text-center transition-colors"
                  >
                    <div className="text-xs text-muted">
                      {new Date(date + "T00:00:00").getFullYear()}年
                    </div>
                    <div className="font-bold text-lg mt-1">
                      {formatDate(date)}
                    </div>
                  </motion.button>
                ))}
              </div>
            )}

            {/* Step 2: 時間帯選択 */}
            {step === "time" && !loading && (
              <div>
                <button
                  onClick={() => setStep("date")}
                  className="text-accent text-sm mb-4 hover:underline"
                >
                  ← 日付を選びなおす
                </button>
                <p className="text-sm font-bold mb-3">
                  {formatDate(selectedDate)} の空き時間
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {timeSlots.length === 0 && (
                    <p className="col-span-2 text-center text-muted py-8">
                      この日は空きがありません
                    </p>
                  )}
                  {timeSlots.map((slot) => (
                    <motion.button
                      key={slot.start}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleSlotSelect(slot)}
                      className="bg-card border border-card-border hover:border-accent/50 rounded-xl p-4 text-center transition-colors"
                    >
                      <div className="font-bold">
                        {formatTime(slot.start)} 〜 {formatTime(slot.end)}
                      </div>
                      <div className="text-xs text-muted mt-1">60分</div>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: 情報入力 */}
            {step === "form" && (
              <div>
                <button
                  onClick={() => setStep("time")}
                  className="text-accent text-sm mb-4 hover:underline"
                >
                  ← 時間帯を選びなおす
                </button>
                <div className="bg-card border border-card-border rounded-xl p-3 mb-5 text-sm">
                  <span className="text-muted">選択中: </span>
                  <span className="font-bold">
                    {formatDate(selectedDate)}{" "}
                    {selectedSlot && formatTime(selectedSlot.start)} 〜{" "}
                    {selectedSlot && formatTime(selectedSlot.end)}
                  </span>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold mb-1.5">
                      お名前 <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="山田 太郎"
                      className="w-full bg-card border border-card-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent/50 transition-colors placeholder:text-muted/50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-1.5">
                      メールアドレス <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="example@email.com"
                      className="w-full bg-card border border-card-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent/50 transition-colors placeholder:text-muted/50"
                    />
                    <p className="text-xs text-muted mt-1">
                      確認メールをお送りします
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-1.5">
                      ご相談内容（任意）
                    </label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="現在の業務内容や課題をご記入ください"
                      rows={3}
                      className="w-full bg-card border border-card-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent/50 transition-colors placeholder:text-muted/50 resize-none"
                    />
                  </div>
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-accent hover:bg-accent-hover text-background font-bold py-3.5 rounded-full text-sm transition-colors"
                  >
                    確認画面へ
                  </motion.button>
                </form>
              </div>
            )}

            {/* Step 4: 確認 */}
            {step === "confirm" && (
              <div>
                <div className="bg-card border border-card-border rounded-xl p-5 space-y-3 mb-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">日時</span>
                    <span className="font-bold">
                      {formatDate(selectedDate)}{" "}
                      {selectedSlot && formatTime(selectedSlot.start)} 〜{" "}
                      {selectedSlot && formatTime(selectedSlot.end)}
                    </span>
                  </div>
                  <div className="border-t border-card-border" />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">お名前</span>
                    <span className="font-bold">{name}</span>
                  </div>
                  <div className="border-t border-card-border" />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">メール</span>
                    <span className="font-bold">{email}</span>
                  </div>
                  {message && (
                    <>
                      <div className="border-t border-card-border" />
                      <div className="text-sm">
                        <span className="text-muted block mb-1">ご相談内容</span>
                        <span className="text-sm">{message}</span>
                      </div>
                    </>
                  )}
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setStep("form")}
                    className="flex-1 border border-card-border hover:border-accent/30 rounded-full py-3.5 text-sm font-bold transition-colors"
                  >
                    修正する
                  </button>
                  <motion.button
                    onClick={handleConfirm}
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 bg-accent hover:bg-accent-hover text-background font-bold py-3.5 rounded-full text-sm transition-colors disabled:opacity-50"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                        予約中...
                      </span>
                    ) : (
                      "予約を確定する"
                    )}
                  </motion.button>
                </div>
              </div>
            )}

            {/* Step 5: 完了 */}
            {step === "done" && (
              <div className="text-center py-6">
                <div className="text-5xl mb-4">&#10003;</div>
                <h4 className="font-bold text-xl mb-3">
                  ご予約ありがとうございます！
                </h4>
                <p className="text-muted text-sm leading-relaxed mb-2">
                  {successMessage}
                </p>
                {zoomUrl && (
                  <a
                    href={zoomUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block bg-[#2D8CFF] hover:bg-[#2681F2] text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors mb-4"
                  >
                    Zoom ミーティングリンク
                  </a>
                )}
                <p className="text-muted text-xs mb-6">
                  ※ Zoomリンクは確認メールにも記載されています
                </p>
                <motion.button
                  onClick={onClose}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-accent hover:bg-accent-hover text-background font-bold px-8 py-3 rounded-full text-sm transition-colors"
                >
                  閉じる
                </motion.button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
