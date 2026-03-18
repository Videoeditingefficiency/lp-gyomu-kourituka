/**
 * Zoom Server-to-Server OAuth でミーティングを作成するユーティリティ
 */

interface ZoomTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface ZoomMeeting {
  id: number;
  join_url: string;
  start_url: string;
  password: string;
}

/** Server-to-Server OAuth でアクセストークンを取得 */
async function getZoomAccessToken(): Promise<string> {
  const credentials = Buffer.from(
    `${process.env.ZOOM_CLIENT_ID}:${process.env.ZOOM_CLIENT_SECRET}`
  ).toString("base64");

  const res = await fetch(
    `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${process.env.ZOOM_ACCOUNT_ID}`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    }
  );

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Zoom token error: ${error}`);
  }

  const data: ZoomTokenResponse = await res.json();
  return data.access_token;
}

/** Zoomミーティングを作成し、参加URLを返す */
export async function createZoomMeeting({
  topic,
  startTime,
  durationMinutes = 60,
}: {
  topic: string;
  startTime: string;
  durationMinutes?: number;
}): Promise<ZoomMeeting> {
  const accessToken = await getZoomAccessToken();

  const res = await fetch("https://api.zoom.us/v2/users/me/meetings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      topic,
      type: 2, // スケジュールされたミーティング
      start_time: startTime,
      duration: durationMinutes,
      timezone: "Asia/Tokyo",
      settings: {
        join_before_host: true,
        waiting_room: false,
        auto_recording: "none",
        meeting_authentication: false,
      },
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Zoom meeting creation error: ${error}`);
  }

  const data = await res.json();
  return {
    id: data.id,
    join_url: data.join_url,
    start_url: data.start_url,
    password: data.password,
  };
}
