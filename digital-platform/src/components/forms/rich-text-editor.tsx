'use client';

import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import {
  Bold, Italic, Underline, Strikethrough, Code, 
  List, ListOrdered, Quote, Link, 
  Image, Heading1, Heading2, Heading3,
  AlignLeft, AlignCenter, AlignRight,
  Undo, Redo
} from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

const toolbarButtons = [
  { icon: Undo, title: 'Undo', command: 'undo' },
  { icon: Redo, title: 'Redo', command: 'redo' },
  { type: 'separator' },
  { icon: Bold, title: 'Bold', command: 'bold' },
  { icon: Italic, title: 'Italic', command: 'italic' },
  { icon: Underline, title: 'Underline', command: 'underline' },
  { icon: Strikethrough, title: 'Strikethrough', command: 'strikeThrough' },
  { icon: Code, title: 'Inline Code', command: 'inlineCode' },
  { type: 'separator' },
  { icon: Heading1, title: 'Heading 1', command: 'heading1' },
  { icon: Heading2, title: 'Heading 2', command: 'heading2' },
  { icon: Heading3, title: 'Heading 3', command: 'heading3' },
  { type: 'separator' },
  { icon: List, title: 'Bullet List', command: 'bulletList' },
  { icon: ListOrdered, title: 'Numbered List', command: 'orderedList' },
  { icon: Quote, title: 'Quote', command: 'quote' },
  { type: 'separator' },
  { icon: AlignLeft, title: 'Align Left', command: 'justifyLeft' },
  { icon: AlignCenter, title: 'Align Center', command: 'justifyCenter' },
  { icon: AlignRight, title: 'Align Right', command: 'justifyRight' },
  { type: 'separator' },
  { icon: Link, title: 'Insert Link', command: 'createLink' },
  { icon: Image, title: 'Insert Image', command: 'insertImage' },
] as const;

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Start writing...',
  className,
  disabled = false,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const executeCommand = (command: string, value?: string) => {
    if (disabled) return;
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    onChange(editorRef.current?.innerHTML || '');
  };

  const handleInput = () => {
    onChange(editorRef.current?.innerHTML || '');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
      e.preventDefault();
      executeCommand('bold');
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
      e.preventDefault();
      executeCommand('italic');
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'u') {
      e.preventDefault();
      executeCommand('underline');
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
      e.preventDefault();
      if (e.shiftKey) executeCommand('redo');
      else executeCommand('undo');
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  };

  return (
    <div className={cn('border rounded-lg overflow-hidden', className)}>
      {!disabled && (
        <div className="flex flex-wrap gap-1 p-2 border-b bg-muted/50">
          {toolbarButtons.map((item, index) => {
            if (item.type === 'separator') {
              return <div key={index} className="w-px h-6 bg-border mx-1" />;
            }
            const Icon = item.icon;
            return (
              <Button
                key={index}
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => executeCommand(item.command)}
                disabled={disabled}
                title={item.title}
              >
                <Icon className="h-4 w-4" />
              </Button>
            );
          })}
        </div>
      )}
      <div
        ref={editorRef}
        contentEditable={!disabled}
        className={cn(
          'min-h-[200px] p-4 outline-none',
          'placeholder:text-muted-foreground',
          isFocused && 'ring-2 ring-ring ring-offset-2',
          disabled && 'bg-muted/50'
        )}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        data-placeholder={placeholder}
        suppressContentEditableWarning
      />
      <style jsx>{`
        [contenteditable="true"]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
        [contenteditable="true"] {
          white-space: pre-wrap;
          word-wrap: break-word;
        }
      `}</style>
    </div>
  );
}