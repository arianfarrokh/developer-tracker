"use client";

import { LoadingAnimation } from "@/components/shared/main-loading";
import { translate as t } from "@/i18n";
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
import { colors } from "@/lib/color";
import { useAlert } from "@/providers/alert-provider";
import { createNoteMutation, updateNoteMutation } from "./graphql/mutation";
import type { AllNotesQueryResultType } from "./type";
import { DeleteNoteDialog } from "./ui/DeleteNoteDialog";
import { NoteColorPicker } from "./ui/NoteColorPicker";

const styleSelectClass = "h-7 rounded-md border border-border bg-muted px-2 text-sm text-foreground";
const saveErrorMessage = t("couldNotSaveTheNoteTryAgain");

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
        "aria-label": t("noteBody"),
        class: "min-h-48 space-y-4 rounded-lg px-2 py-2 text-sm leading-7 outline-none focus-visible:ring-1 focus-visible:ring-ring/50 [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ms-6 [&_h1]:text-2xl [&_h2]:text-lg [&_h2]:font-bold [&_a]:underline [&_blockquote]:border-s-2 [&_blockquote]:border-ring [&_blockquote]:ps-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-border [&_pre]:bg-background [&_pre]:p-4 [&_pre]:text-left [&_pre]:[direction:ltr] [&_code]:text-primary",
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
    { label: t("bold"), icon: Bold, active: active?.bold, run: () => editor?.chain().focus().toggleBold().run() },
    { label: t("italic"), icon: Italic, active: active?.italic, run: () => editor?.chain().focus().toggleItalic().run() },
    { label: t("bulletList"), icon: List, active: active?.bulletList, run: () => editor?.chain().focus().toggleBulletList().run() },
    { label: t("numberedList"), icon: ListOrdered, active: active?.orderedList, run: () => editor?.chain().focus().toggleOrderedList().run() },
    { label: t("blockquote"), icon: Quote, active: active?.blockquote, run: () => editor?.chain().focus().toggleBlockquote().run() },
    { label: t("codeBlock"), icon: CodeXml, active: active?.codeBlock, run: () => editor?.chain().focus().toggleCodeBlock().run() },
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
      showError(t("enterANoteTitle"));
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
      success(note ? t("noteUpdated") : t("noteSaved"));
      router.replace("/notes");
    } catch {
      showError(saveErrorMessage);
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-1 flex-col px-2 sm:px-6 lg:px-8">
      <form onSubmit={handleSubmit} noValidate aria-labelledby="new-note-heading" className="flex min-w-0 flex-1 flex-col rounded-xl border border-border bg-card p-3 text-foreground shadow-xl shadow-black/15 sm:p-5">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <h1 id="new-note-heading" className="text-xl font-semibold">
            {note ? t("editNote") : t("newNote")}
          </h1>
          <div className="flex items-center gap-3">
            {note && <DeleteNoteDialog note={note} disabled={saving} onDeleted={() => router.replace("/notes")} />}
            <Link href="/notes" className="rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-accent focus-visible:outline">
              <X className="me-1 inline-block size-4" aria-hidden="true" />{t("cancel2")}</Link>
            <Button type="submit" className="px-4" disabled={!editor || saving}>
              {saving ? <LoadingAnimation /> : <Check aria-hidden="true" />}
              {saving ? t("saving2") : note ? t("saveChanges") : t("saveNote")}
            </Button>
          </div>
        </header>
        <div className="mb-3 space-y-1">
          <label htmlFor="note-title" className="flex items-center gap-2 text-sm font-medium">{t("noteTitle")}<span className="text-xs font-normal text-muted-foreground">{t("required")}</span>
          </label>
          <Input
            ref={titleInput}
            id="note-title"
            placeholder={t("forExampleProjectApiSettings")}
            className="border-border dark:bg-muted"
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
        <div role="group" aria-label={t("textFormatting")} className="flex flex-wrap items-center justify-center gap-1.5 rounded-lg border border-border bg-muted p-1.5">
          <select
            aria-label={t("textStyle")}
            disabled={!editor}
            className="h-7 border-e border-border bg-muted px-2 text-sm text-foreground"
            value={active?.heading ? "heading" : "paragraph"}
            onChange={(event) => {
              const chain = editor?.chain().focus();
              if (event.target.value === "heading") chain?.setHeading({ level: 2 }).run();
              else chain?.setParagraph().run();
            }}
          >
            <option value="paragraph">{t("normalText")}</option>
            <option value="heading">{t("heading")}</option>
          </select>
          <select
            aria-label={t("textSize")}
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
            <option value="">{t("defaultSize")}</option>
            {[12, 14, 16, 18, 20, 24, 32].map((size) => (
              <option key={size} value={`${size}px`}>{size} px</option>
            ))}
          </select>
          <NoteColorPicker
            label={t("textColor")}
            color={active?.textStyle?.color}
            defaultColor={colors.text.primary}
            disabled={!editor}
            onOpen={rememberColorSelection}
            onChange={(color) => changeColor("text", color)}
          />
          <NoteColorPicker
            label={t("backgroundColor")}
            color={active?.textStyle?.backgroundColor}
            defaultColor={colors.background.input}
            resetLabel={t("noBackground")}
            disabled={!editor}
            onOpen={rememberColorSelection}
            onChange={(color) => changeColor("background", color)}
          />
          {tools.map(({ label, icon: Icon, active, run }) => (
            <Button key={label} type="button" variant="ghost" size="icon"
              disabled={!editor} aria-label={label} title={label} aria-pressed={Boolean(active)}
              className="text-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground"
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
