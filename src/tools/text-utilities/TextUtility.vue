<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { runTextUtility, textUtilities } from './utilities';
import LocalToolPanel from '@/tools/_shared/LocalToolPanel.vue';
import { useLocalResult } from '@/tools/_shared/use-local-result';

const route = useRoute();
const slug = computed(() => route.path.slice(1) as keyof typeof textUtilities);
const input = ref('');
watch(slug, () => {
  input.value = '';
}, { flush: 'sync' });
const { result, error } = useLocalResult(() => runTextUtility(slug.value, input.value));
</script>

<template>
  <LocalToolPanel v-model:input="input" :sample="textUtilities[slug].sample" :output="result" :error="error" />
</template>
