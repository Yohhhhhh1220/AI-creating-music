/**
 * @fileoverview Control real time music with a MIDI controller
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PlaybackState, Prompt } from './types';
import { GoogleGenAI, LiveMusicFilteredPrompt } from '@google/genai';
import { PromptDjMidi } from './components/PromptDjMidi';
import { ToastMessage } from './components/ToastMessage';
import { LiveMusicHelper } from './utils/LiveMusicHelper';
import { AudioAnalyser } from './utils/AudioAnalyser';
import { WebSocketClient } from './utils/WebSocketClient';

// Fix: Use process.env.API_KEY as per coding guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY, apiVersion: 'v1alpha' });
const model = 'lyria-realtime-exp';

function main() {
  const initialPrompts = buildInitialPrompts();

  const pdjMidi = new PromptDjMidi(initialPrompts);
  document.body.appendChild(pdjMidi);

  const toastMessage = new ToastMessage();
  document.body.appendChild(toastMessage);

  const liveMusicHelper = new LiveMusicHelper(ai, model);
  liveMusicHelper.setWeightedPrompts(initialPrompts);

  const audioAnalyser = new AudioAnalyser(liveMusicHelper.audioContext);
  liveMusicHelper.extraDestination = audioAnalyser.node;

  pdjMidi.addEventListener('prompts-changed', ((e: Event) => {
    const customEvent = e as CustomEvent<Map<string, Prompt>>;
    const prompts = customEvent.detail;
    liveMusicHelper.setWeightedPrompts(prompts);
  }));

  pdjMidi.addEventListener('play-pause', () => {
    liveMusicHelper.playPause();
  });

  liveMusicHelper.addEventListener('playback-state-changed', ((e: Event) => {
    const customEvent = e as CustomEvent<PlaybackState>;
    const playbackState = customEvent.detail;
    pdjMidi.playbackState = playbackState;
    playbackState === 'playing' ? audioAnalyser.start() : audioAnalyser.stop();
  }));

  liveMusicHelper.addEventListener('filtered-prompt', ((e: Event) => {
    const customEvent = e as CustomEvent<LiveMusicFilteredPrompt>;
    const filteredPrompt = customEvent.detail;
    toastMessage.show(filteredPrompt.filteredReason!)
    pdjMidi.addFilteredPrompt(filteredPrompt.text!);
  }));

  const errorToast = ((e: Event) => {
    const customEvent = e as CustomEvent<string>;
    const error = customEvent.detail;
    toastMessage.show(error);
  });

  liveMusicHelper.addEventListener('error', errorToast);
  pdjMidi.addEventListener('error', errorToast);

  audioAnalyser.addEventListener('audio-level-changed', ((e: Event) => {
    const customEvent = e as CustomEvent<number>;
    const level = customEvent.detail;
    pdjMidi.audioLevel = level;
  }));

  // WebSocketクライアントを設定（iPadからのコントローラー操作を受信）
  const wsUrl = getWebSocketUrl();
  const wsClient = new WebSocketClient(wsUrl);
  
  wsClient.addEventListener('connected', () => {
    console.log('WebSocketサーバーに接続しました（iPadからの操作を受信可能）');
  });

  wsClient.addEventListener('setEmotionClickCounts', ((e: Event) => {
    const customEvent = e as CustomEvent<Record<string, number>>;
    const counts = customEvent.detail;
    handleSetEmotionClickCounts(counts, pdjMidi, liveMusicHelper);
  }));

  wsClient.addEventListener('setWeights', ((e: Event) => {
    const customEvent = e as CustomEvent<Record<string, number>>;
    const weights = customEvent.detail;
    handleSetWeights(weights, pdjMidi, liveMusicHelper);
  }));

  // WebSocketサーバーに接続を試みる
  wsClient.connect();

  // IPアドレスを表示
  displayIPAddress();

  // Listen for messages from external websites to control the prompts.
  window.addEventListener('message', (e) => {
    // For security, in a real application, you should check the origin:
    // if (e.origin !== 'https://your-trusted-site.com') return;

    if (typeof e.data !== 'object' || e.data === null) return;

    switch (e.data.type) {
      case 'setWeights': {
        const weights = e.data.payload as Record<string, number>;
        if (!weights) return;
        handleSetWeights(weights, pdjMidi, liveMusicHelper);
        break;
      }
      case 'setEmotionClickCounts': {
        const counts = e.data.payload as Record<string, number>;
        if (!counts) return;
        handleSetEmotionClickCounts(counts, pdjMidi, liveMusicHelper);
        break;
      }
    }
  });
}

function handleSetWeights(
  weights: Record<string, number>,
  pdjMidi: PromptDjMidi,
  liveMusicHelper: LiveMusicHelper
) {
  if (!weights) return;

  const newPrompts = new Map<string, Prompt>();
  // Create a new map based on the current prompts and update weights
  for (const prompt of pdjMidi.prompts.values()) {
    const newPrompt = { ...prompt };
    // Set weight from payload, or 0 if not specified
    newPrompt.weight = weights[prompt.text] ?? 0;
    newPrompts.set(prompt.promptId, newPrompt);
  }
  
  // Update the UI
  pdjMidi.prompts = newPrompts;

  // Update the music generation
  liveMusicHelper.setWeightedPrompts(newPrompts);
}

function handleSetEmotionClickCounts(
  counts: Record<string, number>,
  pdjMidi: PromptDjMidi,
  liveMusicHelper: LiveMusicHelper
) {
  if (!counts) return;
  pdjMidi.setEmotionClickCounts(counts);

  // Calculate new weights based on click counts
  const newPrompts = new Map<string, Prompt>();
  const weightFactor = 0.1; // Each click increases weight by this amount

  for (const prompt of pdjMidi.prompts.values()) {
    const newPrompt = { ...prompt };
    const clickCount = counts[prompt.emotion] ?? 0;
    
    // Calculate weight, capping at the max value of 2
    newPrompt.weight = Math.min(2, clickCount * weightFactor);
    newPrompts.set(prompt.promptId, newPrompt);
  }
  
  // Update the UI with new weights
  pdjMidi.prompts = newPrompts;

  // Update the music generation
  liveMusicHelper.setWeightedPrompts(newPrompts);
}

function getWebSocketUrl(): string {
  // 環境変数からWebSocket URLを取得（本番環境用）
  // 開発環境では、Viteの環境変数を使用可能
  const wsUrl = import.meta.env.VITE_WEBSOCKET_URL;
  if (wsUrl) {
    return wsUrl;
  }

  // 本番環境では自動検出
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const hostname = window.location.hostname;
  
  // 開発環境（localhost）の場合
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'ws://localhost:3001';
  }
  
  // 本番環境では同じホストのWebSocketサーバーを想定
  // 注意: 実際のデプロイ先によっては、別のURLを指定する必要があります
  // 例: Renderの場合、WebSocketサーバーは別のサービスとしてデプロイされます
  return `${protocol}//${hostname}:3001`;
}

function displayIPAddress() {
  // 現在のURLからIPアドレスを取得
  const hostname = window.location.hostname;
  const port = window.location.port || '3000';
  
  // IPアドレスを表示する要素を作成
  const ipInfo = document.createElement('div');
  ipInfo.style.cssText = `
    position: fixed;
    top: 10px;
    right: 10px;
    background: rgba(0, 0, 0, 0.7);
    color: white;
    padding: 10px 15px;
    border-radius: 5px;
    font-family: monospace;
    font-size: 12px;
    z-index: 10000;
    max-width: 300px;
  `;
  
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    ipInfo.innerHTML = `
      <div style="margin-bottom: 5px;"><strong>ローカルモード</strong></div>
      <div>iPadからアクセスするには、同じネットワーク上の他のデバイスから以下のURLを開いてください:</div>
      <div style="margin-top: 5px; color: #4CAF50; word-break: break-all;">
        http://[あなたのPCのIPアドレス]:${port}
      </div>
      <div style="margin-top: 5px; font-size: 11px; color: #ccc;">
        IPアドレスはWebSocketサーバーのコンソールに表示されます
      </div>
    `;
  } else {
    ipInfo.innerHTML = `
      <div style="margin-bottom: 5px;"><strong>ネットワークモード</strong></div>
      <div>iPadでこのURLを開いてください:</div>
      <div style="margin-top: 5px; color: #4CAF50; word-break: break-all;">
        ${window.location.origin}
      </div>
    `;
  }
  
  document.body.appendChild(ipInfo);
}

function buildInitialPrompts() {
  // Pick 3 random prompts to start at weight = 1
  const startOn = [...DEFAULT_PROMPTS]
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  const prompts = new Map<string, Prompt>();

  for (let i = 0; i < DEFAULT_PROMPTS.length; i++) {
    const promptId = `prompt-${i}`;
    const prompt = DEFAULT_PROMPTS[i];
    const { text, color, emotion } = prompt;
    prompts.set(promptId, {
      promptId,
      text,
      emotion,
      weight: startOn.includes(prompt) ? 1 : 0,
      cc: i,
      color,
    });
  }

  return prompts;
}

const DEFAULT_PROMPTS = [
  // High Arousal, Positive: "Awestruck & Expansive"
  { color: '#ffafcc', emotion: 'Exhilarated', text: 'ambient, awe, expansive vista, soaring synth pads, shimmering arpeggios, bright textures, majestic, completely without drums or bass' },
  { color: '#ffc8dd', emotion: 'Excited', text: 'ambient, wonder, cosmic nebula, sparkling chimes, evolving dense harmony, powerful, uplifting, completely without drums or bass' },
  { color: '#a2d2ff', emotion: 'Inspired', text: 'ambient, discovery, crystalline cave, bright resonant tones, fast-flowing textures, inspired, completely without drums or bass' },
  { color: '#bde0fe', emotion: 'Joyful', text: 'ambient, euphoric, gentle light beams, dense layers of strings, fast movement, joyful, major key, completely without drums or bass' },

  // Low Arousal, Positive: "Serene & Luminous"
  { color: '#a3b18a', emotion: 'Calm', text: 'ambient, serene, calm water, gentle pads, slow-moving harmony, peaceful, luminous, completely without drums or bass' },
  { color: '#cddafd', emotion: 'Relaxed', text: 'ambient, tranquil, deep space, soft drone, ethereal synth bells, meditative, warm, completely without drums or bass' },
  { color: '#fefae0', emotion: 'Content', text: 'ambient, contented, peaceful meadow, soft sunlight, gentle arpeggios, warm strings, completely without drums or bass' },
  { color: '#fff1e6', emotion: 'Hopeful', text: 'ambient, hopeful, sunrise, slowly evolving textures, ascending pads, optimistic glow, completely without drums or bass' },

  // Low Arousal, Negative: "Mysterious & Contemplative"
  { color: '#6d6875', emotion: 'Melancholy', text: 'ambient, mysterious, deep forest, ethereal pads, sparse resonant plucks, minor key, contemplative, completely without drums or bass' },
  { color: '#b5838d', emotion: 'Lonely', text: 'ambient, introspective, ancient ruins, distant choir, slow-panning textures, reflective, solemn, completely without drums or bass' },
  { color: '#e5989b', emotion: 'Tired', text: 'ambient, enigmatic, foggy landscape, muffled sounds, slow-detuned synth, questioning, minor key, completely without drums or bass' },
  { color: '#dee2e6', emotion: 'Apathetic', text: 'ambient, nocturnal, starlight, quiet drone, crystalline textures, wondering, vast, completely without drums or bass' },

  // High Arousal, Negative: "Tense & Unsettling Mystery"
  { color: '#ffb4a2', emotion: 'Anxious / Rushed', text: 'ambient, tense, strange artifacts, dissonant undertones, high-pitched drone, unsettling, suspenseful, completely without drums or bass' },
  { color: '#e56b6f', emotion: 'Tense', text: 'ambient, foreboding, approaching storm, low rumbling drone, irregular metallic sounds, ominous, completely without drums or bass' },
  { color: '#ffddd2', emotion: 'Irritated', text: 'ambient, disoriented, shifting labyrinth, atonal pads, random short sounds, confusing, unstable, completely without drums or bass' },
  { color: '#a0c4ff', emotion: 'Surprised', text: 'ambient, eerie, abandoned space station, cold digital textures, faint static, strange echoes, isolated, completely without drums or bass' },
];

main();
