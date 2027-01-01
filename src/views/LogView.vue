<script setup lang="ts">
import { computed, nextTick, ref, shallowReactive, useTemplateRef, watch } from 'vue';
import { getLogFile } from '@/api/asf';
import LoadingButton from '@/components/LoadingButton.vue';
import useLiveLog from '@/composables/useLiveLog';
import { t } from '@/i18n';
import { logParts, useSettingsStore, type LogTimestamp } from '@/stores/settings';
import { downloadLog } from '@/utils/download';
import { notifyError } from '@/utils/notify';
import parseLogLine, { type LogLine } from '@/utils/parseLogLine';

const settings = useSettingsStore();
const terminal = useTemplateRef('terminal');

// The numbers only identify the lines, earlier ones get negative numbers
const lines = shallowReactive<(LogLine & { id: number })[]>([]);
let firstId = 0;
let lastId = 0;

/** How many lines of the file are not shown yet, unknown until they are needed */
const remaining = ref<number | null>(null);

useLiveLog((newLines, isReconnected) => {
  // Lines may be missing in between and ASF starts a new file when it restarts, so this starts over like a reload
  if (isReconnected) {
    lines.length = 0;
    remaining.value = null;
  }

  for (const line of newLines) lines.push({ id: lastId++, ...parseLogLine(line) });
});

// Stays at the end, unless the user scrolled up. This runs before the new lines are shown.
watch(() => lines.length, async () => {
  const element = terminal.value;
  if (!element || element.scrollTop < element.scrollHeight - element.clientHeight - 20) return;
  await nextTick();
  element.scrollTop = element.scrollHeight;
});

// Lines from the log file
const loading = ref(false);
const downloading = ref(false);
const isComplete = computed(() => remaining.value !== null && remaining.value <= 0);

async function loadPrevious() {
  if (loading.value) return;
  loading.value = true;

  try {
    const count = settings.previousAmount;
    remaining.value ??= (await getLogFile(count)).TotalLines - lines.length;
    if (remaining.value <= 0) return;

    const { Content: previous } = await getLogFile(count, remaining.value);
    firstId -= previous.length;
    lines.unshift(...previous.map((line, index) => ({ id: firstId + index, ...parseLogLine(line) })));
    remaining.value -= count;
  } catch (error) {
    notifyError(error);
  } finally {
    loading.value = false;
  }
}

async function download() {
  if (downloading.value) return;
  downloading.value = true;

  try {
    const maxCount = 2_147_483_647;
    downloadLog((await getLogFile(maxCount)).Content);
  } catch (error) {
    notifyError(error);
  } finally {
    downloading.value = false;
  }
}

// Appearance
const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit' } as const;
const dateOptions = { year: '2-digit', month: '2-digit', day: '2-digit', ...timeOptions } as const;

const formatTime: Record<LogTimestamp, (time: Date) => string> = {
  timeOnlyEu: time => time.toLocaleTimeString('de-DE', timeOptions),
  timeOnlyLocale: time => time.toLocaleTimeString(),
  timeOnlyUs: time => time.toLocaleTimeString('en-US', timeOptions),
  timeDateEu: time => time.toLocaleString('de-DE', dateOptions),
  timeDateLocale: time => time.toLocaleString(),
  timeDateUs: time => time.toLocaleString('en-US', dateOptions),
};

function getParts({ time, process, level, logger, text }: LogLine) {
  const isShown = (part: keyof typeof logParts) => (settings.logInformation & logParts[part]) !== 0;

  return [
    isShown('time') && time && { name: 'time', text: `[${formatTime[settings.logTimestamp](time)}]` },
    isShown('process') && { name: 'process', text: process },
    isShown('level') && { name: 'level', text: level, modifier: level?.toLowerCase() },
    isShown('logger') && { name: 'logger', text: logger },
    { name: 'separator', text: '>' },
    { name: 'text', text },
  ].filter(part => part && part.text) as { name: string; text: string; modifier?: string }[];
}
</script>

<template>
  <main class="main-container main-container--fullheight main-container--terminal">
    <div class="container">
      <div class="terminal-container">
        <div class="form-item">
          <div class="form-item__buttons">
            <LoadingButton
              class="button--small"
              :loading="loading"
              :disabled="isComplete"
              @click="loadPrevious"
            >
              {{ isComplete ? t('log-previous-done') : t('log-previous', { amount: settings.previousAmount }) }}
            </LoadingButton>
            <LoadingButton
              class="button--small pull-right"
              :loading="downloading"
              @click="download"
            >
              {{ t('log-download') }}
            </LoadingButton>
          </div>
        </div>

        <div
          ref="terminal"
          class="terminal"
        >
          <!-- A line never changes, so only the settings can make it look different -->
          <div
            v-for="line in lines"
            :key="line.id"
            v-memo="[settings.logInformation, settings.logTimestamp]"
            class="terminal-message terminal-message--truncated"
          >
            <span class="terminal-message__content">
              <template
                v-for="{ name, text, modifier } in getParts(line)"
                :key="name"
              ><span :class="[`terminal-message__${name}`, modifier && `terminal-message__${name}--${modifier}`]">{{ text }}</span>{{ ' ' }}</template>
            </span>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<style lang="scss">
.terminal-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}
</style>
