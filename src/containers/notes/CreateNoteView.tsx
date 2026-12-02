"use client";

import { useMutation } from "@apollo/client/react";
import type { SelectionBookmark } from "@tiptap/pm/state";
import { EditorContent, useEditor, useEditorState, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { BackgroundColor, Color, FontSize, TextStyle } from "@tiptap/extension-text-style";
import { Bold, Check, CodeXml, Italic, List, ListOrdered, Quote, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAlert } from "@/providers/alert-provider";
import { createNoteMutation, updateNoteMutation } from "./graphql/mutation";
import type { AllNotesQueryResultType } from "./type";
import { DeleteNoteDialog } from "./ui/DeleteNoteDialog";
import { NoteColorPicker } from "./ui/NoteColorPicker";

const styleSelectClass = "rounded-md border border-slate-700 bg-[#181c2c] px-2 py-1 text-sm text-slate-100";
const saveErrorMessage = "ذخیرهٔ یادداشت انجام نشد. دوباره تلاش کنید.";

function readNoteContent(content?: string): JSONContent | undefined {
  if (!content?.trim()) return undefined;
  try {
    const parsed: unknown = JSON.parse(content);
    if (parsed && typeof parsed === "object") {
      if ("type" in parsed && parsed.type === "doc") return parsed as JSONContent;
      if (Object.keys(parsed).length === 0) return undefined;
    }
    if (typeof parsed === "string") content = parsed;
  } catch {
    // Preserve plain text from older notes.
  }
  return {
    type: "doc",
    content: content.split(/\r?\n/).map((text) => ({
      type: "paragraph",
      content: text ? [{ type: "text", text }] : undefined,
    })),
  };
}

export default function CreateNoteView({ note }: { note?: AllNotesQueryResultType }) {
  const router = useRouter();
  const { success, error: showError } = useAlert();
  const [title, setTitle] = useState(note?.title ?? "");
  const [initialContent] = useState(() => readNoteContent(note?.content));
  const [saving, setSaving] = useState(false);
  const [titleError, setTitleError] = useState(false);
  const titleInput = useRef<HTMLInputElement>(null);
  const colorSelection = useRef<SelectionBookmark | null>(null);
  const [createNote] = useMutation(createNoteMutation);
  const [updateNote] = useMutation(updateNoteMutation);
  const editor = useEditor({
    extensions: [StarterKit, TextStyle, Color, FontSize, BackgroundColor],
    content: initialContent,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": "متن یادداشت",
        class: "min-h-80 space-y-4 rounded-lg px-2 py-4 text-sm leading-7 outline-none focus-visible:ring-1 focus-visible:ring-violet-400/50 [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ms-6 [&_h1]:text-2xl [&_h2]:text-lg [&_h2]:font-bold [&_a]:underline [&_blockquote]:border-s-2 [&_blockquote]:border-violet-400 [&_blockquote]:ps-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-slate-700 [&_pre]:bg-slate-950/60 [&_pre]:p-4 [&_pre]:text-left [&_pre]:[direction:ltr] [&_code]:text-violet-200",
      },
    },
  });
  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      textStyle: editor?.getAttributes("textStyle"),
      bold: editor?.isActive("bold"),
      italic: editor?.isActive("italic"),
      bulletList: editor?.isActive("bulletList"),
      orderedList: editor?.isActive("orderedList"),
      blockquote: editor?.isActive("blockquote"),
      codeBlock: editor?.isActive("codeBlock"),
      heading: editor?.isActive("heading", { level: 2 }),
    }),
  });
  const tools = [
    { label: "پررنگ", icon: Bold, active: active?.bold, run: () => editor?.chain().focus().toggleBold().run() },
    { label: "مورب", icon: Italic, active: active?.italic, run: () => editor?.chain().focus().toggleItalic().run() },
    { label: "فهرست", icon: List, active: active?.bulletList, run: () => editor?.chain().focus().toggleBulletList().run() },
    { label: "فهرست شماره‌دار", icon: ListOrdered, active: active?.orderedList, run: () => editor?.chain().focus().toggleOrderedList().run() },
    { label: "نقل‌قول", icon: Quote, active: active?.blockquote, run: () => editor?.chain().focus().toggleBlockquote().run() },
    { label: "بلوک کد", icon: CodeXml, active: active?.codeBlock, run: () => editor?.chain().focus().toggleCodeBlock().run() },
  ];

  function rememberColorSelection() {
    colorSelection.current = editor?.state.selection.getBookmark() ?? null;
  }

  function changeColor(kind: "text" | "background", color: string | null) {
    if (!editor) return;

    const selection = colorSelection.current?.resolve(editor.state.doc) ?? editor.state.selection;
    const chain = editor.chain().command(({ tr }) => {
      if (!tr.selection.eq(selection)) tr.setSelection(selection);
      return true;
    });

    if (kind === "text") {
      if (color) chain.setColor(color);
      else chain.unsetColor();
    } else {
      if (color) chain.setBackgroundColor(color);
      else chain.unsetBackgroundColor();
    }

    chain.focus().run();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || saving) return;
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError(true);
      titleInput.current?.focus();
      showError("لطفاً عنوان یادداشت را وارد کنید.");
      return;
    }

    setSaving(true);
    try {
      const input = {
        title: trimmedTitle,
        content: JSON.stringify(editor.getJSON()),
        isPinned: note?.isPinned ?? false,
        projectId: note?.projectId,
      };
      const { data } = note
        ? await updateNote({ variables: { input: { ...input, id: note.id } } })
        : await createNote({ variables: { input } });
      if (!data?.response.result) {
        showError(saveErrorMessage);
        setSaving(false);
        return;
      }
      success(note ? "یادداشت به‌روزرسانی شد." : "یادداشت ذخیره شد.");
      router.replace("/notes");
    } catch {
      showError(saveErrorMessage);
      setSaving(false);
    }
  }

  return (
    <div dir="rtl" className="mx-auto flex w-full min-w-0 max-w-6xl flex-1 flex-col px-2 sm:px-6 lg:px-8">
      <form onSubmit={handleSubmit} noValidate aria-labelledby="new-note-heading" className="flex min-w-0 flex-1 flex-col rounded-xl border border-slate-700/80 bg-[#131727] p-3 text-slate-100 shadow-xl shadow-black/15 sm:p-5">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/70 pb-4">
          <h1 id="new-note-heading" className="text-xl font-semibold">
            {note ? "ویرایش یادداشت" : "یادداشت جدید"}
          </h1>
          <div className="flex items-center gap-3">
            {note && <DeleteNoteDialog note={note} disabled={saving} onDeleted={() => router.replace("/notes")} />}
            <Link href="/notes" className="rounded-md px-2 py-1.5 text-sm text-slate-300 hover:bg-slate-700 focus-visible:outline">
              <X className="me-1 inline-block size-4" aria-hidden="true" />
              انصراف
            </Link>
            <Button type="submit" className="bg-violet-500 px-4 font-medium text-white hover:bg-violet-600" disabled={!editor || saving}>
              <Check aria-hidden="true" />
              {saving ? "در حال ذخیره…" : note ? "ذخیره تغییرات" : "ذخیره یادداشت"}
            </Button>
          </div>
        </header>
        <div className="mb-5 space-y-2">
          <label htmlFor="note-title" className="flex items-center gap-2 text-sm font-medium">
            عنوان یادداشت
            <span className="text-xs font-normal text-violet-300">الزامی</span>
          </label>
          <Input
            ref={titleInput}
            id="note-title"
            placeholder="مثلاً تنظیمات API پروژه"
            className="h-11 border-slate-700 bg-slate-950/30 px-3 text-slate-100 placeholder:text-slate-400"
            value={title}
            onChange={(event) => {
              const nextTitle = event.target.value;
              setTitle(nextTitle);
              if (nextTitle.trim()) setTitleError(false);
            }}
            required
            aria-invalid={titleError}
          />
        </div>
        <div role="group" aria-label="قالب‌بندی متن" className="flex flex-wrap items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-white/3 p-1.5">
          <select
            aria-label="نوع متن"
            disabled={!editor}
            className="border-e border-slate-700 bg-[#181c2c] px-2 py-1 text-sm text-slate-100"
            value={active?.heading ? "heading" : "paragraph"}
            onChange={(event) => {
              const chain = editor?.chain().focus();
              if (event.target.value === "heading") chain?.setHeading({ level: 2 }).run();
              else chain?.setParagraph().run();
            }}
          >
            <option value="paragraph">متن عادی</option>
            <option value="heading">سرفصل</option>
          </select>
          <select
            aria-label="اندازه متن"
            className={styleSelectClass}
            disabled={!editor}
            value={active?.textStyle?.fontSize ?? ""}
            onChange={(event) => {
              const size = event.target.value;
              const chain = editor?.chain().focus();
              if (size) chain?.setFontSize(size).run();
              else chain?.unsetFontSize().run();
            }}
          >
            <option value="">اندازه پیش‌فرض</option>
            {[12, 14, 16, 18, 20, 24, 32].map((size) => (
              <option key={size} value={`${size}px`}>{size} px</option>
            ))}
          </select>
          <NoteColorPicker
            label="رنگ متن"
            color={active?.textStyle?.color}
            defaultColor="#f8fafc"
            disabled={!editor}
            onOpen={rememberColorSelection}
            onChange={(color) => changeColor("text", color)}
          />
          <NoteColorPicker
            label="رنگ پس‌زمینه"
            color={active?.textStyle?.backgroundColor}
            defaultColor="#581c87"
            resetLabel="بدون پس‌زمینه"
            disabled={!editor}
            onOpen={rememberColorSelection}
            onChange={(color) => changeColor("background", color)}
          />
          {tools.map(({ label, icon: Icon, active, run }) => (
            <Button key={label} type="button" variant="ghost" size="icon"
              disabled={!editor} aria-label={label} title={label} aria-pressed={Boolean(active)}
              className="text-slate-200 aria-pressed:bg-violet-400/20 aria-pressed:text-violet-200"
              onMouseDown={(event) => event.preventDefault()} onClick={run}>
              <Icon className="size-5" aria-hidden="true" />
            </Button>
          ))}
        </div>
        <EditorContent editor={editor} className="mt-2 flex min-w-0 flex-1 flex-col [&>.tiptap]:flex-1" />
      </form>
    </div>
  );
}
