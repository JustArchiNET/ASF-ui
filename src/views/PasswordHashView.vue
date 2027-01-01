<script setup lang="ts">
import { getAsfConfig, hash } from '@/api/asf';
import PasswordProtection from '@/components/config/PasswordProtection.vue';

defineProps<{ label: string }>();
</script>

<template>
  <PasswordProtection
    id="hash"
    kind="hash"
    config="asf"
    :label="label"
    :format-name="`${label}Format`"
    :target="{ name: 'asf-config' }"
    :load-config="getAsfConfig"
    :protect="hash"
  />
</template>
