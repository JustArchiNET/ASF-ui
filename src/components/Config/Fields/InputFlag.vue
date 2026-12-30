<template>
  <div class="form-item input-option">
    <input-label :label="label" :hasDescription="hasDescription"></input-label>

    <div class="form-item__value">
      <select :id="field" v-model="selectedElement" class="form-item__input" @change="addFlag($event.target.value)">
        <option :value="null" disabled selected hidden>{{ $t('input-select-enum-value') }}</option>
        <option v-if="!hasNoneOption && value !== 0" :value="0">
          {{ $t('none') }}
        </option>
        <option v-for="(enumValue, name) in flags" v-show="enumValue === 0 || !((value & enumValue) === enumValue)" :key="name" :value="enumValue">
          {{ name }}
        </option>
        <option v-if="!hasAllOption && allFlagsValue !== 0 && !((value & allFlagsValue) === allFlagsValue)" :value="allFlagsValue">
          {{ $t('all') }}
        </option>
      </select>

      <div class="input-option__items">
        <button v-for="enumValue in getSelectedFlagValues()" :key="enumValue" class="button input-option__item" @click.prevent="removeFlag(enumValue)">
          {{ resolveFlagName(enumValue) }}
        </button>
      </div>
    </div>

    <input-description v-if="hasDescription" v-show="showDescription" :description="description"></input-description>
  </div>
</template>

<script>
  import Input from './Input.vue';

  export default {
    name: 'InputFlag',
    mixins: [Input],
    data() {
      return {
        selectedElement: null,
      };
    },
    computed: {
      flags() {
        return this.schema.values;
      },
      allFlagsValue() {
        // eslint-disable-next-line no-bitwise
        return Object.values(this.flags).reduce((acc, val) => acc | val, 0);
      },
      hasNoneOption() {
        return Object.values(this.flags).includes(0);
      },
      hasAllOption() {
        return Object.values(this.flags).includes(this.allFlagsValue);
      },
    },
    methods: {
      getSelectedFlagValues() {
        // eslint-disable-next-line no-bitwise
        return [...Array(32).keys()].map(i => 1 << i).filter(val => this.value & val);
      },
      addFlag(input) {
        const parsedInput = (typeof (input) !== (typeof (0))) ? parseInt(input, 10) : input;

        if (!parsedInput && parsedInput !== 0) return;

        if (parsedInput === 0) {
          this.value = 0;
        } else {
          this.value |= parsedInput;
        }

        this.selectedElement = null;
      },
      removeFlag(value) {
        this.value &= ~value;
      },
      resolveFlagName(value) {
        return Object.keys(this.flags).find(key => this.flags[key] === value);
      },
    },
  };
</script>
