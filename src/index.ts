/**
 * openclaw-volcengine-tts
 *
 * Volcengine (Doubao) speech provider plugin for OpenClaw.
 * Registers as a first-class TTS provider — works with messages.tts
 * and Talk Mode.
 *
 * Config in openclaw.json:
 *   messages.tts.provider: "volcengine-tts"
 *
 * Or for Talk Mode:
 *   talk.provider: "volcengine-tts"
 *   talk.providers.volcengine-tts: { voiceId: "zh_female_yingtaowanzi_mars_bigtts" }
 *
 * Env vars:
 *   VOLCENGINE_TTS_APP_ID      — App ID from Volcengine console
 *   VOLCENGINE_TTS_ACCESS_TOKEN — Access token from Volcengine console
 */

import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import type { SpeechProviderPlugin } from "openclaw/plugin-sdk/plugin-entry";
import type {
  SpeechProviderConfiguredContext,
  SpeechSynthesisRequest,
  SpeechSynthesisResult,
  SpeechListVoicesRequest,
  SpeechVoiceOption,
} from "openclaw/plugin-sdk/src/tts/provider-types.js";
import {
  VolcengineTtsClient,
  encodingToExtension,
  encodingToOutputFormat,
} from "./volcengine-tts.js";
import { VOLCENGINE_VOICES } from "./voices.js";

// ---------------------------------------------------------------------------
// Resolve config from multiple sources (plugin config > env vars)
// ---------------------------------------------------------------------------

interface ResolvedConfig {
  appId: string;
  accessToken: string;
  voiceType: string;
  cluster: string;
  encoding: "mp3" | "pcm" | "ogg_opus" | "wav";
  speedRatio: number;
  volumeRatio: number;
  pitchRatio: number;
  emotion?: string;
  language?: string;
}

const DEFAULT_VOICE = "zh_female_yingtaowanzi_mars_bigtts";
const DEFAULT_CLUSTER = "volcano_tts";
const DEFAULT_ENCODING = "mp3";

function resolveConfig(ctx: { cfg?: Record<string, unknown> }): ResolvedConfig | null {
  const pluginConfig = (ctx.cfg as Record<string, unknown>)?.plugins as
    | Record<string, unknown>
    | undefined;
  const entries = pluginConfig?.entries as Record<string, unknown> | undefined;
  const myConfig = ((entries?.["openclaw-volcengine-tts"] as Record<string, unknown>)
    ?.config ?? (entries?.["volcengine-tts"] as Record<string, unknown>)
    ?.config) as Record<string, unknown> | undefined;

  const appId =
    (myConfig?.appId as string) || process.env.VOLCENGINE_TTS_APP_ID || "";
  const accessToken =
    (myConfig?.accessToken as string) ||
    process.env.VOLCENGINE_TTS_ACCESS_TOKEN ||
    "";

  if (!appId || !accessToken) return null;

  return {
    appId,
    accessToken,
    voiceType:
      (myConfig?.voiceType as string) ||
      process.env.VOLCENGINE_TTS_VOICE ||
      DEFAULT_VOICE,
    cluster: (myConfig?.cluster as string) || DEFAULT_CLUSTER,
    encoding:
      ((myConfig?.encoding as string) || DEFAULT_ENCODING) as ResolvedConfig["encoding"],
    speedRatio: Number(myConfig?.speedRatio) || 1.0,
    volumeRatio: Number(myConfig?.volumeRatio) || 1.0,
    pitchRatio: Number(myConfig?.pitchRatio) || 1.0,
    emotion: myConfig?.emotion as string | undefined,
    language: myConfig?.language as string | undefined,
  };
}

// ---------------------------------------------------------------------------
// Speech provider
// ---------------------------------------------------------------------------

function buildVolcengineSpeechProvider(): SpeechProviderPlugin {
  return {
    id: "volcengine-tts",
    label: "Volcengine (Doubao)",
    aliases: ["volcengine", "doubao", "doubao-tts"],

    isConfigured(ctx: SpeechProviderConfiguredContext): boolean {
      const appId =
        process.env.VOLCENGINE_TTS_APP_ID ||
        ((ctx as unknown as { cfg: Record<string, unknown> }).cfg as any)
          ?.plugins?.entries?.["openclaw-volcengine-tts"]?.config?.appId ||
        ((ctx as unknown as { cfg: Record<string, unknown> }).cfg as any)
          ?.plugins?.entries?.["volcengine-tts"]?.config?.appId;
      const token =
        process.env.VOLCENGINE_TTS_ACCESS_TOKEN ||
        ((ctx as unknown as { cfg: Record<string, unknown> }).cfg as any)
          ?.plugins?.entries?.["openclaw-volcengine-tts"]?.config?.accessToken ||
        ((ctx as unknown as { cfg: Record<string, unknown> }).cfg as any)
          ?.plugins?.entries?.["volcengine-tts"]?.config?.accessToken;
      return Boolean(appId && token);
    },

    async synthesize(req: SpeechSynthesisRequest): Promise<SpeechSynthesisResult> {
      const config = resolveConfig(req as unknown as { cfg: Record<string, unknown> });
      if (!config) {
        throw new Error(
          "Volcengine TTS not configured. Set VOLCENGINE_TTS_APP_ID and VOLCENGINE_TTS_ACCESS_TOKEN."
        );
      }

      // Determine encoding based on target
      let encoding = config.encoding;
      if (req.target === "voice-note") {
        // Voice messages prefer ogg_opus for Telegram/WhatsApp compatibility
        encoding = "ogg_opus";
      }

      // Allow per-request voice override via TTS directives
      const overrides = req.overrides as Record<string, Record<string, unknown>> | undefined;
      const voiceId =
        (overrides?.elevenlabs?.voiceId as string) ||
        config.voiceType;

      const client = new VolcengineTtsClient({
        appId: config.appId,
        accessToken: config.accessToken,
        cluster: config.cluster,
      });

      const audioBuffer = await client.synthesize({
        text: req.text,
        voiceType: voiceId,
        encoding,
        speedRatio: config.speedRatio,
        volumeRatio: config.volumeRatio,
        pitchRatio: config.pitchRatio,
        emotion: config.emotion,
        language: config.language,
      });

      return {
        audioBuffer,
        outputFormat: encodingToOutputFormat(encoding),
        fileExtension: encodingToExtension(encoding),
        voiceCompatible: encoding === "ogg_opus",
      };
    },

    async listVoices(_req: SpeechListVoicesRequest): Promise<SpeechVoiceOption[]> {
      return VOLCENGINE_VOICES.map((v) => ({
        id: v.id,
        name: v.name,
        category: v.category,
        description: v.description,
        locale: v.locale,
        gender: v.gender,
      }));
    },
  };
}

// ---------------------------------------------------------------------------
// Plugin entry
// ---------------------------------------------------------------------------

export default definePluginEntry({
  id: "openclaw-volcengine-tts",
  name: "Volcengine TTS",
  description:
    "Volcengine (Doubao) speech provider — high-quality Chinese TTS for OpenClaw",
  register(api) {
    api.registerSpeechProvider(buildVolcengineSpeechProvider());
  },
});
