# Shared Reusable UI Components (`src/components/ui/`)

All pages and feature components MUST reuse the shared UI primitives from `src/components/ui/` rather than writing raw `<button>`, `<select>`, card `<div>`, search input, or `<table>` markup.

---

## Core Primitives

| Component        | File                                   | Key Props & Variants                                                                                                                                                                                                                                                                   |
| ---------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`         | `src/components/ui/Button.tsx`         | Single button used app-wide (`type="button"` default). `variant`: `"primary" \| "secondary" \| "outline" \| "ghost" \| "danger" \| "ghostDanger" \| "link"`. `size`: `"xs" \| "sm" \| "md" \| "lg" \| "icon" \| "iconSm"`. Supports `isLoading`, `fullWidth`, `leftIcon`, `rightIcon`. |
| `Card`           | `src/components/ui/Card.tsx`           | Shared surface card (`Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`). Supports `padding`: `"none" \| "sm" \| "md" \| "lg"`, `rounded`: `"xl" \| "2xl"`, `hoverable`.                                                                                |
| `SearchInput`    | `src/components/ui/SearchInput.tsx`    | Search input with left icon, optional `onClear` `<Button>`, and `shortcutBadge`.                                                                                                                                                                                                       |
| `Input`          | `src/components/ui/Input.tsx`          | Form input with `label`, `error`, `helperText`, `leftIcon`, `rightIcon`.                                                                                                                                                                                                               |
| `Select`         | `src/components/ui/Select.tsx`         | Styled native select with `label`, `options`, `error`, `helperText`.                                                                                                                                                                                                                   |
| `MultiSelect`    | `src/components/ui/MultiSelect.tsx`    | Searchable multi-select with tag chips, viewport-aware flip, and `<Button>` remove triggers.                                                                                                                                                                                           |
| `Table`          | `src/components/ui/Table.tsx`          | Composable table primitives (`Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`, `TableEmpty`).                                                                                                                                                                 |
| `DataTable`      | `src/components/ui/DataTable.tsx`      | Generic sortable, searchable, selectable, paginated data table powered by `Button` pagination controls.                                                                                                                                                                                |
| `Modal`          | `src/components/ui/Modal.tsx`          | Accessible backdrop modal (`sm \| md \| lg \| xl`) with Escape key handling and `<Button>` close trigger.                                                                                                                                                                              |
| `Badge`          | `src/components/ui/Badge.tsx`          | Status badge (`default \| success \| warning \| danger \| info \| purple \| neutral`).                                                                                                                                                                                                 |
| `StatCard`       | `src/components/ui/StatCard.tsx`       | Dashboard KPI metric card with trend badge and SVG sparkline.                                                                                                                                                                                                                          |
| `Switch`         | `src/components/ui/Switch.tsx`         | Accessible checkbox-backed toggle switch (`checked`, `onCheckedChange`, `label`, `offLabel`, `onLabel`, `isLoading`).                                                                                                                                                                  |
| `RichTextEditor` | `src/components/ui/RichTextEditor.tsx` | SSR-safe dynamic TipTap editor (`RichTextEditorInner`) with `<Button>` formatting toolbar.                                                                                                                                                                                             |

---

## Usage Rule

- Import specific UI primitives directly (e.g., `import { Button } from "@/components/ui/Button"`) to keep Server/Client boundaries explicit and bundles lean.
- If a new button style, card padding, or table capability is required, extend the shared component instead of building one-off inline UI.
