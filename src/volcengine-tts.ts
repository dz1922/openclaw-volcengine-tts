/**
 * Volcengine (Doubao) TTS API client
 *
 * API endpoint: https://openspeech.bytedance.com/api/v1/tts
 * Docs: https://www.volcengine.com/docs/6561/79823
 */

import { randomUUID } from "node:crypto";

export interface VolcengineTtsOptions {
  appId: string;
  accessToken: string;
  cluster?: string;
}

export interface SynthesizeOptions {
  text: string;
  voiceType?: string;
  encoding?: "mp3" | "pcm" | "ogg_opus" | "wav";
  speedRatio?: number;
  volumeRatio?: number;
  pitchRatio?: number;
  emotion?: string;
  language?: string;
  sampleRate?: number;
}

export interface VolcengineResponse {
  reqid: string;
  code: number;
  message: string;
  operation: string;
  sequence: number;
  data: string; // base64-encoded audio
}

const DEFAULT_CLUSTER = "volcano_tts";
const DEFAULT_VOICE = "zh_female_yingtaowanzi_mars_bigtts";
const DEFAULT_ENCODING = "mp3";
const DEFAULT_SAMPLE_RATE = 24000;
const API_URL = "https://openspeech.bytedance.com/api/v1/tts";

export class VolcengineTtsClient {
  private appId: string;
  private accessToken: string;
  private cluster: string;

  constructor(options: VolcengineTtsOptions) {
    this.appId = options.appId;
    this.accessToken = options.accessToken;
    this.cluster = options.cluster ?? DEFAULT_CLUSTER;
  }

  async synthesize(options: SynthesizeOptions): Promise<Buffer> {
    const reqId = randomUUID();
    const encoding = options.encoding ?? DEFAULT_ENCODING;
    const sampleRate = options.sampleRate ?? DEFAULT_SAMPLE_RATE;

    const request: Record<string, unknown> = {
      app: {
        appid: this.appId,
        token: "access_token", // placeholder per API spec
        cluster: this.cluster,
      },
      user: {
        uid: "openclaw-plugin",
      },
      audio: {
        voice_type: options.voiceType ?? DEFAULT_VOICE,
        encoding,
        speed_ratio: options.speedRatio ?? 1.0,
        volume_ratio: options.volumeRatio ?? 1.0,
        pitch_ratio: options.pitchRatio ?? 1.0,
        sample_rate: sampleRate,
      },
      request: {
        reqid: reqId,
        text: options.text,
        text_type: "plain",
        operation: "query",
        with_frontend: 1,
        frontend_type: "unitTson",
      },
    };

    // Emotion control (supported by some voice types)
    if (options.emotion) {
      (request.audio as Record<string, unknown>).emotion = options.emotion;
      (request.audio as Record<string, unknown>).enable_emotion = true;
    }

    // Explicit language hint
    if (options.language) {
      (request.audio as Record<string, unknown>).explicit_language =
        options.language;
    }

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer;${this.accessToken}`,
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(
        `Volcengine TTS HTTP error: ${response.status} ${response.statusText}`
      );
    }

    const result = (await response.json()) as VolcengineResponse;

    if (result.code !== 3000) {
      throw new Error(
        `Volcengine TTS error ${result.code}: ${result.message}`
      );
    }

    if (!result.data) {
      throw new Error("Volcengine TTS returned empty audio data");
    }

    return Buffer.from(result.data, "base64");
  }
}

/**
 * Map encoding format to file extension
 */
export function encodingToExtension(
  encoding: string
): string {
  switch (encoding) {
    case "mp3":
      return ".mp3";
    case "pcm":
      return ".pcm";
    case "ogg_opus":
      return ".ogg";
    case "wav":
      return ".wav";
    default:
      return ".mp3";
  }
}

/**
 * Map encoding format to MIME-compatible output format string
 */
export function encodingToOutputFormat(encoding: string): string {
  switch (encoding) {
    case "mp3":
      return "mp3";
    case "pcm":
      return "pcm";
    case "ogg_opus":
      return "ogg";
    case "wav":
      return "wav";
    default:
      return "mp3";
  }
}
