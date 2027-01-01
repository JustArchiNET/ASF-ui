<script setup lang="ts">
const value = defineModel<boolean>();
</script>

<template>
  <div class="form-item__buttons">
    <button
      class="button"
      :class="{ 'button--active': value }"
      @click="value = true"
    >
      ✔
    </button>
    <button
      class="button"
      :class="{ 'button--cancel': !value }"
      @click="value = false"
    >
      ✖
    </button>
  </div>
</template>
