"use client";

import { useEffect, useRef } from "react";

interface RichEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

export default function RichEditor({ value, onChange, placeholder, rows = 10 }: RichEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<unknown>(null);
  const isReady = useRef(false);

  useEffect(() => {
    if (!editorRef.current || isReady.current) return;
    isReady.current = true;

    let destroyed = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let instance: any = null;

    import("ckeditor5").then(({ ClassicEditor, Essentials, Bold, Italic, Paragraph, Heading, List, BlockQuote, Code, CodeBlock, Link }) => {
      if (destroyed || !editorRef.current) return;

      ClassicEditor.create(editorRef.current!, {
        plugins: [Essentials, Bold, Italic, Paragraph, Heading, List, BlockQuote, Code, CodeBlock, Link],
        toolbar: ["heading", "|", "bold", "italic", "code", "codeBlock", "|", "bulletedList", "numberedList", "blockQuote", "|", "link"],
        initialData: value,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      }).then((editor: any) => {
        if (destroyed) { editor.destroy(); return; }
        instance = editor;
        instanceRef.current = editor;
        editor.model.document.on("change:data", () => {
          onChange(editor.getData());
        });
      }).catch(console.error);
    });

    return () => {
      destroyed = true;
      if (instance) instance.destroy();
    };
  }, []);

  // Sync external value changes (e.g. reset)
  useEffect(() => {
    const ed = instanceRef.current as { getData: () => string; setData: (d: string) => void } | null;
    if (ed && ed.getData() !== value) ed.setData(value);
  }, [value]);

  return (
    <div className="ckeditor-dark mt-1 rounded-xl overflow-hidden border border-white/20 focus-within:border-cyan-300">
      <div ref={editorRef} />
      <style>{`
        .ckeditor-dark .ck.ck-editor__main > .ck-editor__editable {
          background: rgba(255,255,255,0.05);
          color: white;
          min-height: ${rows * 1.75}rem;
          border: none;
        }
        .ckeditor-dark .ck.ck-toolbar {
          background: rgba(255,255,255,0.08);
          border: none;
          border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        .ckeditor-dark .ck.ck-toolbar .ck-toolbar__items .ck-button {
          color: #cbd5e1;
        }
        .ckeditor-dark .ck.ck-toolbar .ck-toolbar__items .ck-button:hover {
          background: rgba(255,255,255,0.1);
        }
        .ckeditor-dark .ck.ck-editor__editable:not(.ck-editor__nested-editable).ck-focused {
          box-shadow: none;
        }
      `}</style>
    </div>
  );
}
