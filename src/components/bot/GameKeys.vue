<script setup lang="ts">
defineProps<{
  /** Names of the games by key */
  keys: Record<string, string>;
}>();
</script>

<template>
  <table class="bgr__table">
    <tbody>
      <tr>
        <th>Game</th>
        <th>Key</th>
      </tr>
      <tr
        v-for="(name, key) in keys"
        :key="key"
      >
        <td>{{ name }}</td>
        <td>{{ key }}</td>
      </tr>
    </tbody>
  </table>
</template>

<style lang="scss">
.bgr__table {
  min-width: 100%;
  text-align: center;

  td {
    @media screen and (max-width: 335px) {
      padding: 0.35em 0.5em;
    }
  }
}
</style>
