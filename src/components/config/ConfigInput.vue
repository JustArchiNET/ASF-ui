<script setup lang="ts">
import { faKey, faQuestion } from '@fortawesome/free-solid-svg-icons';
import { computed, ref, type Component } from 'vue';
import IconButton from '@/components/IconButton.vue';
import type { ConfigField, ValueType } from '@/config/types';
import { t } from '@/i18n';
import InputBoolean from './inputs/InputBoolean.vue';
import InputDictionary from './inputs/InputDictionary.vue';
import InputEnum from './inputs/InputEnum.vue';
import InputEnumList from './inputs/InputEnumList.vue';
import InputFlag from './inputs/InputFlag.vue';
import InputGames from './inputs/InputGames.vue';
import InputNumber from './inputs/InputNumber.vue';
import InputString from './inputs/InputString.vue';
import InputTags from './inputs/InputTags.vue';
import InputUnknown from './inputs/InputUnknown.vue';

/** One property of a config: its label, the input that fits its type and its description. */
const { field, idPrefix = '' } = defineProps<{
  field: ConfigField;
  /** Needed if the same property can also be on the page below a window */
  idPrefix?: string;
}>();
const value = defineModel<unknown>();

const showDescription = ref(false);
const id = computed(() => idPrefix + field.paramName);
const name = computed(() => field.label ?? field.param);

const inputs: Partial<Record<ValueType['type'], Component>> = {
  boolean: InputBoolean,
  string: InputString,
  uint64: InputString,
  byte: InputNumber,
  uint16: InputNumber,
  uint32: InputNumber,
  enum: InputEnum,
  flag: InputFlag,
};
const tagTypes: ValueType['type'][] = ['byte', 'uint16', 'uint32', 'uint64', 'string'];

const input = computed<Component>(() => {
  if (field.type === 'hashSet' || field.type === 'list') {
    if (field.param === 'GamesPlayedWhileIdle' && field.botName) return InputGames;
    if (field.values.type === 'enum') return InputEnumList;
    return tagTypes.includes(field.values.type) ? InputTags : InputUnknown;
  }

  if (field.type === 'dictionary') return field.value.type === 'enum' ? InputDictionary : InputUnknown;
  return inputs[field.type] ?? InputUnknown;
});

const currentValue = computed({
  get: () => (value.value === undefined ? field.defaultValue : value.value),
  set: (newValue) => { value.value = newValue; },
});
</script>

<template>
  <div class="form-item form-item--config">
    <div class="form-item__label">
      <label :for="id">{{ name }}</label>
      <IconButton
        v-if="field.description"
        class="form-item__description-icon"
        :icon="faQuestion"
        :label="t('config-description', { name })"
        :tooltip="false"
        :aria-expanded="showDescription"
        @click="showDescription = !showDescription"
      />
      <IconButton
        v-if="field.protectRoute"
        class="form-item__description-icon pull-right"
        :icon="faKey"
        :label="t('config-protect', { name })"
        :to="field.protectRoute"
      />
    </div>

    <div class="form-item__value">
      <component
        :is="input"
        :id="id"
        v-model="currentValue"
        :field="field"
      />
    </div>

    <Transition
      v-if="field.description"
      name="form-item__description"
    >
      <div
        v-show="showDescription"
        class="form-item__description"
      >
        <div class="form-item__description-clip">
          <div
            class="form-item__description-content"
            v-html="field.description"
          />
        </div>
      </div>
    </Transition>
  </div>
</template>

<style lang="scss">
// Animating the row from 0fr to 1fr slides the description open to its actual height
.form-item__description {
  display: grid;
  grid-template-rows: 1fr;
}

.form-item__description-clip {
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.form-item__description-enter-from, .form-item__description-leave-to {
  grid-template-rows: 0fr;
  opacity: 0;
}

.form-item__description-enter-active, .form-item__description-leave-active {
  transition: grid-template-rows .25s, opacity .25s;
}

.form-item__description-content {
  margin: 1em 0;
}
</style>
