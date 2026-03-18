import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import nodemailer from "nodemailer";
import { createZoomMeeting } from "@/lib/zoom";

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
 * Gmail OAuth2 を使ってメールを送信する
 */
async function sendConfirmationEmail({
  to,
  name,
  dateStr,
  timeStr,
  message,
  zoomUrl,
}: {
  to: string;
  name: string;
  dateStr: string;
  timeStr: string;
  message?: string;
  zoomUrl: string;
}) {
  const auth = getOAuth2Client();
  const accessTokenResponse = await auth.getAccessToken();
  const accessToken = accessTokenResponse.token;

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      type: "OAuth2",
      user: process.env.GMAIL_ADDRESS,
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
      accessToken: accessToken ?? undefined,
    },
  });

  const htmlBody = `
    <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 24px;">無料相談のご予約確認</h1>
      </div>
      <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 12px 12px;">
        <p style="font-size: 16px; color: #333;">${name} 様</p>
        <p style="color: #555; line-height: 1.8;">
          無料相談のご予約をいただき、ありがとうございます。<br>
          以下の内容でご予約を承りました。
        </p>
        <div style="background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #888; width: 100px;">日時</td>
              <td style="padding: 8px 0; font-weight: bold; color: #333;">${dateStr} ${timeStr}〜（60分）</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #888;">お名前</td>
              <td style="padding: 8px 0; color: #333;">${name}</td>
            </tr>
            ${message ? `
            <tr>
              <td style="padding: 8px 0; color: #888; vertical-align: top;">ご相談内容</td>
              <td style="padding: 8px 0; color: #333;">${message}</td>
            </tr>
            ` : ""}
          </table>
        </div>
        <div style="background: #e8f4fd; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center;">
          <p style="color: #1a73e8; font-weight: bold; margin: 0 0 12px 0; font-size: 14px;">Zoom ミーティング</p>
          <a href="${zoomUrl}" style="display: inline-block; background: #1a73e8; color: white; text-decoration: none; padding: 12px 32px; border-radius: 8px; font-weight: bold; font-size: 16px;">Zoomに参加する</a>
          <p style="color: #888; font-size: 12px; margin: 12px 0 0 0; word-break: break-all;">${zoomUrl}</p>
        </div>
        <p style="color: #555; line-height: 1.8;">
          当日は上記のZoomリンクからご参加ください。<br>
          日程変更やキャンセルをご希望の場合は、お気軽にご連絡ください。
        </p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #999; font-size: 12px; text-align: center;">
          業務効率化サービス<br>
          ※ このメールは自動送信されています
        </p>
      </div>
    </div>
  `;

  // 予約者への確認メール
  await transporter.sendMail({
    from: `業務効率化サービス <${process.env.GMAIL_ADDRESS}>`,
    to,
    subject: `【予約確認】${dateStr} ${timeStr}〜 無料相談のご予約`,
    html: htmlBody,
  });

  // 自分への通知メール
  await transporter.sendMail({
    from: `業務効率化サービス <${process.env.GMAIL_ADDRESS}>`,
    to: process.env.GMAIL_ADDRESS!,
    subject: `【新規予約】${name} 様 - ${dateStr} ${timeStr}〜`,
    html: `
      <div style="font-family: sans-serif; padding: 20px;">
        <h2>新しい無料相談の予約が入りました</h2>
        <p><strong>お名前:</strong> ${name}</p>
        <p><strong>メール:</strong> ${to}</p>
        <p><strong>日時:</strong> ${dateStr} ${timeStr}〜（60分）</p>
        ${message ? `<p><strong>ご相談内容:</strong> ${message}</p>` : ""}
        <p><strong>Zoom:</strong> <a href="${zoomUrl}">${zoomUrl}</a></p>
      </div>
    `,
  });
}

interface BookingRequest {
  name: string;
  email: string;
  message?: string;
  startTime: string;
  endTime: string;
}

/**
 * 予約を作成するAPI
 * POST /api/calendar/book
 * Zoomミーティング作成 → Google Calendarイベント追加 → 確認メール送信
 */
export async function POST(request: NextRequest) {
  try {
    const body: BookingRequest = await request.json();
    const { name, email, message, startTime, endTime } = body;

    if (!name || !email || !startTime || !endTime) {
      return NextResponse.json(
        { error: "必須項目が入力されていません" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "メールアドレスの形式が正しくありません" },
        { status: 400 }
      );
    }

    const auth = getOAuth2Client();
    const calendar = google.calendar({ version: "v3", auth });

    // ダブルブッキング防止: 予約枠の空き状況を再確認
    const busyCheck = await calendar.freebusy.query({
      requestBody: {
        timeMin: startTime,
        timeMax: endTime,
        timeZone: "Asia/Tokyo",
        items: [{ id: "primary" }],
      },
    });

    const busySlots = busyCheck.data.calendars?.primary?.busy || [];
    if (busySlots.length > 0) {
      return NextResponse.json(
        { error: "この時間帯はすでに予約が入っています。別の時間帯をお選びください。" },
        { status: 409 }
      );
    }

    const start = new Date(startTime);
    const dateStr = start.toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "Asia/Tokyo",
    });
    const timeStr = start.toLocaleTimeString("ja-JP", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Tokyo",
    });

    // Zoom ミーティングを作成
    const zoom = await createZoomMeeting({
      topic: `【無料相談】${name} 様`,
      startTime,
    });

    const description = [
      `【無料相談予約】`,
      ``,
      `お名前: ${name}`,
      `メール: ${email}`,
      message ? `ご相談内容: ${message}` : "",
      ``,
      `日時: ${dateStr} ${timeStr}〜（60分）`,
      ``,
      `Zoom: ${zoom.join_url}`,
    ]
      .filter(Boolean)
      .join("\n");

    // Google Calendar にイベント作成（ZoomリンクをURLフィールドにも設定）
    const event = await calendar.events.insert({
      calendarId: "primary",
      requestBody: {
        summary: `【無料相談】${name} 様`,
        description,
        location: zoom.join_url,
        start: {
          dateTime: startTime,
          timeZone: "Asia/Tokyo",
        },
        end: {
          dateTime: endTime,
          timeZone: "Asia/Tokyo",
        },
        conferenceData: {
          entryPoints: [
            {
              entryPointType: "video",
              uri: zoom.join_url,
              label: "Zoom ミーティング",
            },
          ],
          conferenceSolution: {
            name: "Zoom",
            key: { type: "addOn" },
          },
          conferenceId: String(zoom.id),
        },
        reminders: {
          useDefault: false,
          overrides: [
            { method: "email", minutes: 60 },
            { method: "popup", minutes: 10 },
          ],
        },
      },
    });

    // 確認メール送信（予約者 + 自分）
    await sendConfirmationEmail({
      to: email,
      name,
      dateStr,
      timeStr,
      message,
      zoomUrl: zoom.join_url,
    });

    return NextResponse.json({
      success: true,
      eventId: event.data.id,
      zoomUrl: zoom.join_url,
      message: `${dateStr} ${timeStr}〜 でご予約を承りました。Zoomリンク付きの確認メールをお送りしましたのでご確認ください。`,
    });
  } catch (error) {
    console.error("Booking error:", error);
    return NextResponse.json(
      { error: "予約の作成に失敗しました。しばらくしてから再度お試しください。" },
      { status: 500 }
    );
  }
}
