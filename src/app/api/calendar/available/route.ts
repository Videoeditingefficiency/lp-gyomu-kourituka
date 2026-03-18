import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";

/** 予約可能な時間帯の設定 */
const BUSINESS_HOURS = {
  start: 10, // 10:00
  end: 20, // 20:00
  slotDurationMinutes: 60,
  daysAhead: 14, // 2週間先まで表示
};

/** 予約不可の曜日（0=日, 6=土） */
const CLOSED_DAYS = [0, 6];

/** 予定の前後に確保するバッファ（ミリ秒） */
const BUFFER_MS = 60 * 60 * 1000; // 1時間

/** JST（UTC+9）のオフセット（ミリ秒） */
const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

function jstToUtc(year: number, month: number, day: number, hour = 0, minute = 0): Date {
  return new Date(Date.UTC(year, month - 1, day, hour, minute) - JST_OFFSET_MS);
}

function nowInJST() {
  const now = new Date();
  const jst = new Date(now.getTime() + JST_OFFSET_MS);
  return {
    year: jst.getUTCFullYear(),
    month: jst.getUTCMonth() + 1,
    day: jst.getUTCDate(),
    date: now,
  };
}

function formatDateJST(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

interface BusyPeriod {
  start: Date;
  end: Date;
}

/**
 * Events List API でイベントを取得し、前後バッファ付きのbusy期間を返す
 * Free/Busy APIだと transparency: "transparent" のイベントが無視されるため、
 * Events List API を使用して全イベントを確実に取得する
 */
async function getBusyPeriods(
  calendar: ReturnType<typeof google.calendar>,
  timeMin: string,
  timeMax: string
): Promise<BusyPeriod[]> {
  const response = await calendar.events.list({
    calendarId: "primary",
    timeMin,
    timeMax,
    singleEvents: true,
    orderBy: "startTime",
  });

  const events = response.data.items || [];
  const busyPeriods: BusyPeriod[] = [];

  for (const event of events) {
    if (event.status === "cancelled") continue;

    // 終日イベントは時間帯の判定に含めない
    if (event.start?.date && !event.start?.dateTime) continue;

    const start = new Date(event.start?.dateTime || event.start?.date || "");
    const end = new Date(event.end?.dateTime || event.end?.date || "");

    if (isNaN(start.getTime()) || isNaN(end.getTime())) continue;

    // 前後バッファを追加
    busyPeriods.push({
      start: new Date(start.getTime() - BUFFER_MS),
      end: new Date(end.getTime() + BUFFER_MS),
    });
  }

  return busyPeriods;
}

function getOAuth2Client() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );
  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  });
  return oauth2Client;
}

/**
 * 指定期間の空き時間スロットを返すAPI
 * GET /api/calendar/available?date=2026-03-20
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const targetDate = searchParams.get("date");

    const auth = getOAuth2Client();
    const calendar = google.calendar({ version: "v3", auth });

    const jst = nowInJST();
    const nowUtc = jst.date;

    if (targetDate) {
      const [y, m, d] = targetDate.split("-").map(Number);

      // 当日以前はスロットなし
      const todayStr = formatDateJST(jst.year, jst.month, jst.day);
      if (targetDate <= todayStr) {
        return NextResponse.json({ slots: [] });
      }

      const dayStartUtc = jstToUtc(y, m, d, BUSINESS_HOURS.start);
      const dayEndUtc = jstToUtc(y, m, d, BUSINESS_HOURS.end);

      // バッファ分広げて取得
      const queryStart = new Date(dayStartUtc.getTime() - BUFFER_MS);
      const queryEnd = new Date(dayEndUtc.getTime() + BUFFER_MS);

      const busyPeriods = await getBusyPeriods(
        calendar,
        queryStart.toISOString(),
        queryEnd.toISOString()
      );

      const availableSlots: { start: string; end: string }[] = [];
      for (let hour = BUSINESS_HOURS.start; hour < BUSINESS_HOURS.end; hour++) {
        const slotStartUtc = jstToUtc(y, m, d, hour);
        const slotEndUtc = jstToUtc(y, m, d, hour + 1);

        if (slotStartUtc <= nowUtc) continue;

        const isBusy = busyPeriods.some(
          (busy) => slotStartUtc < busy.end && slotEndUtc > busy.start
        );

        if (!isBusy) {
          availableSlots.push({
            start: slotStartUtc.toISOString(),
            end: slotEndUtc.toISOString(),
          });
        }
      }

      return NextResponse.json({ slots: availableSlots });
    }

    // 日付一覧モード：翌日から2週間分
    const startY = jst.year;
    const startM = jst.month;
    const startD = jst.day + 1;

    const rangeStartUtc = jstToUtc(startY, startM, startD, 0);
    const rangeEndUtc = new Date(rangeStartUtc.getTime() + BUSINESS_HOURS.daysAhead * 24 * 60 * 60 * 1000);

    const queryStart = new Date(rangeStartUtc.getTime() - BUFFER_MS);
    const queryEnd = new Date(rangeEndUtc.getTime() + BUFFER_MS);

    const busyPeriods = await getBusyPeriods(
      calendar,
      queryStart.toISOString(),
      queryEnd.toISOString()
    );

    const availableDates: string[] = [];

    for (let i = 0; i < BUSINESS_HOURS.daysAhead; i++) {
      const cursorUtc = new Date(rangeStartUtc.getTime() + i * 24 * 60 * 60 * 1000);
      const cursorJst = new Date(cursorUtc.getTime() + JST_OFFSET_MS);
      const dayOfWeek = cursorJst.getUTCDay();
      const cy = cursorJst.getUTCFullYear();
      const cm = cursorJst.getUTCMonth() + 1;
      const cd = cursorJst.getUTCDate();

      if (CLOSED_DAYS.includes(dayOfWeek)) continue;

      let hasSlot = false;
      for (let hour = BUSINESS_HOURS.start; hour < BUSINESS_HOURS.end; hour++) {
        const slotStartUtc = jstToUtc(cy, cm, cd, hour);
        const slotEndUtc = jstToUtc(cy, cm, cd, hour + 1);

        if (slotStartUtc <= nowUtc) continue;

        const isBusy = busyPeriods.some(
          (busy) => slotStartUtc < busy.end && slotEndUtc > busy.start
        );

        if (!isBusy) {
          hasSlot = true;
          break;
        }
      }

      if (hasSlot) {
        availableDates.push(formatDateJST(cy, cm, cd));
      }
    }

    return NextResponse.json({ dates: availableDates });
  } catch (error) {
    console.error("Calendar API error:", error);
    return NextResponse.json(
      { error: "空き時間の取得に失敗しました" },
      { status: 500 }
    );
  }
}
