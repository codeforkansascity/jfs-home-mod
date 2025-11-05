<script lang="ts" setup>
import CIcon from '@coreui/icons-vue';
import CharacterCount from '@tiptap/extension-character-count';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import StarterKit from '@tiptap/starter-kit';
import { EditorContent, useEditor } from '@tiptap/vue-3';
import { ref, watch } from 'vue';

interface RichTextInputProps {
  modelValue: string | undefined;
  maxlength: number | undefined;
}
const props = defineProps<RichTextInputProps>();

const emit = defineEmits(['update:modelValue']);

const focused = ref<boolean>();
const editor = useEditor({
  content: "",
  extensions: [
    StarterKit,
    TextAlign.configure({
      types: ['heading', 'paragraph'],
    }),
    Underline,
    Highlight.configure({}),
    CharacterCount.configure({
      limit: props.maxlength
    })
  ],
  onUpdate({ editor }) {
    emit('update:modelValue', editor.getHTML())
  },
  onFocus: () => focused.value = true,
  onBlur: () => focused.value = false
});

watch(() => props.modelValue, (_modelValue) => {
  if (!editor.value) return;
  if (editor.value.isFocused) return;

  editor.value.commands.setContent(_modelValue || '');
});

const commands = [
  [
    {
      icon: 'cil-header',
      onClick: () => editor.value?.chain().focus().toggleHeading({ level: 3 }).run()
    }
  ],
  [
    {
      icon: 'cil-bold',
      onClick: () => editor.value?.chain().focus().toggleBold().run()
    },
    {
      icon: 'cil-italic',
      onClick: () => editor.value?.chain().focus().toggleItalic().run()
    },
    {
      icon: 'cil-underline',
      onClick: () => editor.value?.chain().focus().toggleUnderline().run()
    },
    {
      icon: 'cil-strikethrough',
      onClick: () => editor.value?.chain().focus().toggleStrike().run()
    }
  ],
  [
    {
      icon: 'cil-list',
      onClick: () => editor.value?.chain().focus().toggleBulletList().run()
    },
    {
      icon: 'cil-list-numbered',
      onClick: () => editor.value?.chain().focus().toggleOrderedList().run()
    },
  ],
  [
    {
      icon: 'cil-align-left',
      onClick: () => editor.value?.chain().focus().setTextAlign('left').run()
    },
    {
      icon: 'cil-align-center',
      onClick: () => editor.value?.chain().focus().setTextAlign('center').run()
    },
    {
      icon: 'cil-align-right',
      onClick: () => editor.value?.chain().focus().setTextAlign('right').run()
    },
    {
      icon: 'cil-justify-center',
      onClick: () => editor.value?.chain().focus().setTextAlign('justify').run()
    }
  ],
  [
    { icon: 'cil-highlighter', onClick: () => editor.value?.commands.toggleHighlight() }
  ]
];
</script>

<template>
  <div class="rich-text-input" :class="{ 'rich-text-input--focused': focused }">
    <div class="rich-text-input__toolbar">
      <template v-for="(group, groupIndex) in commands" :key="groupIndex">
        <button v-for="(command, commandIndex) in group" :key="commandIndex" @click="command.onClick" type="button"
          class="rich-text-input__toolbar-button">
          <CIcon :icon="command.icon" />
        </button>
        <div class="rich-text-input__toolbar-divider"></div>
      </template>
      <div v-if="props.maxlength !== undefined" class="rich-text-input__toolbar-maxlength">{{
        editor?.storage.characterCount.characters() }} / {{ props.maxlength }}</div>
    </div>
    <editor-content :editor="editor" />
  </div>
</template>

<style lang="scss">
.rich-text-input {
  border: var(--cui-border-width) solid #CCCCCC;
  border-radius: var(--cui-border-radius);

  .tiptap {
    outline: 0px !important;

    padding: 6px 12px;
  }

  &--focused,
  &:focus {
    border-color: rgb(127.5, 224, 213.5);
    outline: 0;
    box-shadow: 0 0 0 0.25rem rgba(0, 193, 172, 0.25);
  }

  &__toolbar {
    min-height: 40px;
    background-color: rgba(#CCCCCC, 0.6);

    display: flex;
    flex-direction: row;

    align-items: center;

    padding: 0px 8px;
  }

  &__toolbar-button {
    border: 0px;
    border-radius: 100%;
    background: transparent;
    margin: 2px 4px;
  }

  &__toolbar-divider {
    height: 32px;
    width: 0px;

    border: 1px solid rgba(0, 0, 0, 0.4)
  }

  &__toolbar-maxlength {
    margin-left: auto;
  }

  mark {
    background-color: #FC8955;
    color: #000;
  }
}
</style>