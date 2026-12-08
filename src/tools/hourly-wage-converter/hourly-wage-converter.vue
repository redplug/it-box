<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { hourlyToMonthly, monthlyToHourly } from './hourly-wage-converter.models';

const weekly = ref(40);
const hourly = ref(10000);
const monthly = ref(2090000);
const a = computed(() => {
  try {
    return hourlyToMonthly(hourly.value, weekly.value);
  }
  catch {
    return null;
  }
});
const b = computed(() => {
  try {
    return monthlyToHourly(monthly.value, weekly.value);
  }
  catch {
    return null;
  }
});
const { t } = useI18n();
</script>

<template>
  <div>
    <n-form-item :label="t('tools.hourly-wage-converter.weeklyHours')">
      <n-input-number v-model:value="weekly" :min="1" :max="168" />
    </n-form-item><c-card :title="t('tools.hourly-wage-converter.fromHourly')">
      <n-input-number v-model:value="hourly" :min="0" />
      <p v-if="a">
        {{ t('tools.hourly-wage-converter.monthlySalary') }} {{ a.monthly }}원 · {{ t('tools.hourly-wage-converter.annualSalary') }} {{ a.annual }}원 ({{ a.hours }}{{ t('tools.hourly-wage-converter.monthHours') }})
      </p>
    </c-card><c-card :title="t('tools.hourly-wage-converter.fromMonthly')">
      <n-input-number v-model:value="monthly" :min="0" />
      <p v-if="b">
        {{ t('tools.hourly-wage-converter.hourlyOutput') }} {{ b.hourly }}원 ({{ b.hours }}{{ t('tools.hourly-wage-converter.monthHours') }})
      </p>
    </c-card>
  </div>
</template>

<style scoped>
.n-input-number,
.n-select {
  width: 100%;
}
</style>
