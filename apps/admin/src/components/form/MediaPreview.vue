<script lang="ts" setup>
import { CIcon } from '@coreui/icons-vue';

interface MediaPreviewProps {
  src?: string;
  contentType?: string;
  thumbnail?: boolean;
  height?: string | number;
  width?: string | number;
}
const {
  src,
  contentType,
  thumbnail = false,
  height,
  width,
} = defineProps<MediaPreviewProps>();

</script>

<template>
  <div class="media-preview" :class="{ 'media-preview--thumbnail': thumbnail }">
    <img v-if="contentType?.startsWith('image') && src" :src="src" :height="height" :width="width" />
    <video v-else-if="contentType?.startsWith('video') && src" :src="src" preload="metadata" :height="height" :width="width" :controls="!thumbnail" />
    <audio v-else-if="contentType?.startsWith('audio') && src && !thumbnail" controls>
      <source :src="src" :type="contentType" />
    </audio>
    <CIcon v-else-if="contentType?.startsWith('audio') && src" icon="cil-audio" size="3xl" />
    <CIcon v-else icon="cil-warning" size="3xl" />
  </div>
</template>

<style lang="scss" scoped>
.media-preview {
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;

  img, video, audio {
    max-width: 100%;
    max-height: 100%;
  }
}

.media-preview--thumbnail {
  img, video {
    object-fit: cover;
  }
}
</style>