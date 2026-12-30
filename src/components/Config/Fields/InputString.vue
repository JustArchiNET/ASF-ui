<template>
  <div class="form-item">
    <input-label :label="label" :hasDescription="hasDescription"></input-label>

    <div class="form-item__value">
      <div :class="{ 'input-string__wrapper': schema.clearable }">
        <input
          :id="field"
          v-model="value"
          class="form-item__input"
          type="text"
          :name="field"
          :placeholder="effectivePlaceholder"
          :disabled="cleared"
          @blur="onBlur"
          @keypress="onKeyPress"
        >
        <button
          v-if="schema.clearable"
          v-tooltip="cleared ? $t('keep-unchanged-tooltip') : $t('clear-value-tooltip')"
          type="button"
          class="button input-string__clear"
          :class="{ 'button--cancel': cleared }"
          @click="toggleClear"
        >
          <FontAwesomeIcon :icon="cleared ? 'undo-alt' : 'trash'"></FontAwesomeIcon>
        </button>
      </div>
      <span v-if="hasErrors" class="form-item__error">{{ errorText }}</span>
    </div>

    <input-description v-if="hasDescription" v-show="showDescription" :description="description"></input-description>
  </div>
</template>

<script>
  import Input from './Input.vue';

  export default {
    name: 'InputString',
    mixins: [Input],
    data() {
      return {
        cleared: false,
      };
    },
    computed: {
      effectivePlaceholder() {
        return this.cleared ? this.$t('clear-value') : this.placeholder;
      },
    },
    methods: {
      toggleClear() {
        this.cleared = !this.cleared;

        if (this.cleared) {
          this.value = null;
          this.$emit('update', null, this.field);
        } else {
          this.value = undefined;
          this.$emit('update', undefined, this.field);
        }
      },
      onBlur() {
        if (this.value === '') this.value = this.schema.clearable ? undefined : this.defaultValue;
      },
      onKeyPress($event) {
        if (this.schema.type !== 'uint64') return true;

        const charCode = ($event.which) ? $event.which : $event.keyCode;
        if ((charCode > 31 && (charCode < 48 || charCode > 57)) && charCode !== 46) return $event.preventDefault();
        return true;
      },
    },
  };
</script>

<style lang="scss" scoped>
  .input-string__wrapper {
    display: flex;
    gap: 0.5em;
  }

  .input-string__clear {
    flex-shrink: 0;
  }
</style>
