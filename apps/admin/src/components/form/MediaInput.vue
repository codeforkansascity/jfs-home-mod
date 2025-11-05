<script lang="ts" setup>
import { CButton, CFormInput, CFormLabel, CInputGroup, CInputGroupText } from '@coreui/vue';
import { CIcon } from '@coreui/icons-vue';
import { whenever } from '@vueuse/core';
import { ref } from 'vue';
import MediaPreview from '@/components/form/MediaPreview.vue';

interface MediaInputProps {
  label: string;
  placeholder?: string;
  accept?: string;
  media?: {
    name: string;
    url: string;
    contentType: string;
  };
}
const { 
  label,
  placeholder = 'No file chosen',
  media
} = defineProps<MediaInputProps>();

const emit = defineEmits(['change']);

const selectedFileName = ref<string>();
const selectedFileSrc = ref<string>();
const selectedFileContentType = ref<string>();

whenever(() => media, (_media) => {
  selectedFileName.value = _media.name;
  selectedFileSrc.value = _media.url;
  selectedFileContentType.value = _media.contentType;
}, { immediate: true });

const onChange = (ev: Event) => {
  const files = (ev.target as HTMLInputElement).files;
  const _selectedFile = files ? files[0] : undefined;
  if (!_selectedFile) { 
    return;
  }

  selectedFileName.value = _selectedFile.name;
  selectedFileSrc.value = URL.createObjectURL(_selectedFile);
  selectedFileContentType.value = _selectedFile.type;

  emit('change', _selectedFile);
}

</script>

<template>
  <CFormLabel v-if="label">{{ label }}</CFormLabel>
  <CInputGroup class="media-input-group">
    <CButton type="button" variant="outline" color="light" class="btn-media-preview">
      <MediaPreview v-if="selectedFileSrc" :src="selectedFileSrc" :content-type="selectedFileContentType" thumbnail height="132px" width="132px" />
      <CIcon v-else icon="cil-cloud-upload" style="height: 4rem; width: 4rem;" />
    </CButton>
    <CInputGroupText v-if="!selectedFileName" class="flex-grow-1 text-muted">{{ placeholder }}</CInputGroupText>
    <CInputGroupText v-if="selectedFileName" class="flex-grow-1">{{ selectedFileName }}</CInputGroupText>
    <CFormInput type="file" :accept="accept" @change="onChange" style="position: absolute; inset: 0px; height: 100%; width: 100%; opacity: 0;"/>
  </CInputGroup>
</template>

<style lang="scss" scoped>
.btn-media-preview {
  padding: 0px;

  height: 134px;
  width: 134px;

  .media-preview {
    border-top-left-radius: var(--cui-btn-border-radius);
    border-bottom-left-radius: var(--cui-btn-border-radius);

    img, video {
      object-fit: cover;
    }
  }
}

.media-input-group {
  height: 134px;
}

.media-input {
  position: absolute;
  inset: 0px;
  height: 100%;
  width: 100%;
  opacity: 0;
  z-index: 10;
}
</style>