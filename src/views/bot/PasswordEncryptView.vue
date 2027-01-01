<script setup lang="ts">
import { encrypt, getBotConfig } from '@/api/asf';
import PasswordProtection from '@/components/config/PasswordProtection.vue';

defineProps<{ name: string; label: string }>();
</script>

<template>
  <PasswordProtection
    id="password"
    kind="encrypt"
    config="bot"
    :label="label"
    :format-name="label.startsWith('Steam') ? 'PasswordFormat' : `${label}Format`"
    :target="{ name: 'bot-config', params: { bot: name } }"
    :load-config="() => getBotConfig(name)"
    :protect="encrypt"
  />
</template>
