<script setup lang="ts">
import { onMounted, onUnmounted, onUpdated, useTemplateRef } from 'vue';

/** Shrinks its text until it fits on a single line. Sizes are in em. */
const { min = 1, max = 1 } = defineProps<{ min?: number; max?: number }>();

const element = useTemplateRef('element');

function fit() {
  const { style } = element.value!;
  let size = max;

  // With lines of 1px, the height is the number of lines
  style.display = 'inline-block';
  style.lineHeight = '1px';
  style.fontSize = `${size}em`;

  while (element.value!.offsetHeight > 1 && size > min) {
    size -= 0.05;
    style.fontSize = `${size}em`;
  }

  style.display = '';
  style.lineHeight = '';
}

// The available space changes with the parent, the text itself through an update
let width = 0;
const observer = new ResizeObserver(([entry]) => {
  if (!entry || entry.contentRect.width === width) return;
  width = entry.contentRect.width;
  fit();
});

onMounted(() => observer.observe(element.value!.parentElement!));
onUpdated(fit);
onUnmounted(() => observer.disconnect());
</script>

<template>
  <span ref="element"><slot /></span>
</template>
