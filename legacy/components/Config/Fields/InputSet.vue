<template>
  <div class="form-item">
    <input-label :label="label" :hasDescription="hasDescription"></input-label>

    <div class="form-item__value">
      <select :id="field" v-model="selectedElement" class="form-item__input" @change="addElement($event.target.value)">
        <option :value="null" disabled selected hidden>{{ $t('input-select-enum-value') }}</option>
        <option v-if="value.length" value="__NONE__">
          {{ $t('none') }}
        </option>
        <option v-for="(enumValue, name) in selectableEnumValues" v-show="!value.includes(enumValue)" :key="name" :value="enumValue">
          {{ name }}
        </option>
        <option v-if="availableEnumValues.length" value="__ALL__">
          {{ $t('all') }}
        </option>
      </select>

      <div class="input-option__items">
        <button v-for="(item, index) in value" :key="index" class="button input-option__item" @click.prevent="removeElement(item)">
          {{ resolveOption(item) }}
        </button>
      </div>
    </div>

    <input-description v-if="hasDescription" v-show="showDescription" :description="description"></input-description>
  </div>
</template>

<script>
  import Input from './Input.vue';

  export default {
    name: 'InputSet',
    mixins: [Input],
    data() {
      return {
        selectedElement: null,
      };
    },
    computed: {
      availableEnumValues() {
        const availableEnumValues = [];

        Object.keys(this.selectableEnumValues).forEach(key => {
          if (this.value.includes(this.selectableEnumValues[key])) return;
          availableEnumValues.push(this.selectableEnumValues[key]);
        });

        return availableEnumValues;
      },
      enumValues() {
        return this.schema.values.values;
      },
      selectableEnumValues() {
        const { validValues } = this.schema;
        if (!validValues) return this.enumValues;

        return Object.fromEntries(Object.entries(this.enumValues).filter(([, enumValue]) => validValues.includes(enumValue)));
      },
    },
    created() {
      this.value.sort();
    },
    methods: {
      addElement(input) {
        if (input === '__NONE__') {
          this.value = [];
          this.selectedElement = null;
          return;
        }

        if (input === '__ALL__') {
          this.value = Object.values(this.selectableEnumValues).sort();
          this.selectedElement = null;
          return;
        }

        const parsedInput = (typeof (input) !== (typeof (0))) ? parseInt(input, 10) : input;

        if (this.value.includes(parsedInput)) return;

        this.value.push(parsedInput);
        this.value.sort();

        this.selectedElement = null;
      },
      removeElement(input) {
        const parsedInput = (typeof (input) !== (typeof (0))) ? parseInt(input, 10) : input;
        this.value = this.value.filter(item => item !== parsedInput);
      },
      resolveOption(value) {
        return Object.keys(this.enumValues).find(key => this.enumValues[key] === value);
      },
    },
  };
</script>
