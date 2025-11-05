<script lang="ts" setup>
import { computed } from 'vue';
import range from 'lodash.range';
import { CPagination, CPaginationItem } from '@coreui/vue';

interface PaginationProps {
  pages: number;
  limit?: number;
}
const {
  pages = 10,
  limit = 5,
} = defineProps<PaginationProps>();
const model = defineModel<number>({
  default: 1
});

const pageWindow = computed(() => {
  const _pageWindow = range(Math.ceil(-limit / 2), Math.ceil(limit / 2)).map(i => i + model.value).filter(i => i > 0 && i <= pages);

  while (_pageWindow.length < limit && _pageWindow[_pageWindow.length - 1] < pages) {
    if (_pageWindow[0] > 1) {
      _pageWindow.unshift(_pageWindow[0] - 1);
    }
    else {
      _pageWindow.push(_pageWindow[_pageWindow.length - 1] + 1);
    }
  }

  return _pageWindow;
});

const toFirstPage = () => model.value = 1;
const toPrevPage = () => model.value = model.value > 1 ? model.value - 1 : 1;
const toPage = (page: number) => model.value = page;
const toNextPage = () => model.value = model.value < pages ? model.value + 1 : pages;
const toLastPage = () => model.value = model.value = pages;
</script>

<template>
  <CPagination>
    <CPaginationItem v-if="pages > 3" :disabled="model === 1" @click="toFirstPage"><<</CPaginationItem>
    <CPaginationItem :disabled="model === 1" @click="toPrevPage"><</CPaginationItem>
    <CPaginationItem v-for="page of pageWindow" :key="page" @click="toPage(page)" :active="page === model">{{ page }}</CPaginationItem>
    <CPaginationItem :disabled="model === pages" @click="toNextPage">></CPaginationItem>
    <CPaginationItem v-if="pages > 3" :disabled="model === pages" @click="toLastPage">>></CPaginationItem>
  </CPagination>
</template>