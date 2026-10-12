# UI component guide

The [official shadcn-svelte catalog](https://www.shadcn-svelte.com/docs/components) lists **64 UI categories**. This project now has all **60 installable category folders** under `resources/js/components/ui` and **64 matching usage guides** here. Combobox, Data Table, and Date Picker are compositions of installed components; Typography is a styling guide. They have usage pages but no separate component folder in the official registry.

Import installed components from `@/components/ui/<folder>` (`@/` points to `resources/js/`). Each guide shows the project import path, a Svelte 5 example, key props or parts, and a link to the official reference. Check each folder’s `index.ts` for its exact exports.

| Category                                | Implementation        |
| --------------------------------------- | --------------------- |
| [Accordion](accordion.md)               | Installed             |
| [Alert](alert.md)                       | Installed             |
| [Alert Dialog](alert-dialog.md)         | Installed             |
| [Aspect Ratio](aspect-ratio.md)         | Installed             |
| [Attachment](attachment.md)             | Installed             |
| [Avatar](avatar.md)                     | Installed             |
| [Badge](badge.md)                       | Installed             |
| [Breadcrumb](breadcrumb.md)             | Installed             |
| [Bubble](bubble.md)                     | Installed             |
| [Button](button.md)                     | Installed             |
| [Button Group](button-group.md)         | Installed             |
| [Calendar](calendar.md)                 | Installed             |
| [Card](card.md)                         | Installed             |
| [Carousel](carousel.md)                 | Installed             |
| [Chart](chart.md)                       | Installed             |
| [Checkbox](checkbox.md)                 | Installed             |
| [Collapsible](collapsible.md)           | Installed             |
| [Combobox](combobox.md)                 | Composition / styling |
| [Command](command.md)                   | Installed             |
| [Context Menu](context-menu.md)         | Installed             |
| [Data Table](data-table.md)             | Composition / styling |
| [Date Picker](date-picker.md)           | Composition / styling |
| [Dialog](dialog.md)                     | Installed             |
| [Drawer](drawer.md)                     | Installed             |
| [Dropdown Menu](dropdown-menu.md)       | Installed             |
| [Empty](empty.md)                       | Installed             |
| [Field](field.md)                       | Installed             |
| [Hover Card](hover-card.md)             | Installed             |
| [Input](input.md)                       | Installed             |
| [Input Group](input-group.md)           | Installed             |
| [Input OTP](input-otp.md)               | Installed             |
| [Item](item.md)                         | Installed             |
| [Kbd](kbd.md)                           | Installed             |
| [Label](label.md)                       | Installed             |
| [Marker](marker.md)                     | Installed             |
| [Menubar](menubar.md)                   | Installed             |
| [Message](message.md)                   | Installed             |
| [Message Scroller](message-scroller.md) | Installed             |
| [Native Select](native-select.md)       | Installed             |
| [Navigation Menu](navigation-menu.md)   | Installed             |
| [Pagination](pagination.md)             | Installed             |
| [Popover](popover.md)                   | Installed             |
| [Progress](progress.md)                 | Installed             |
| [Questionnaire](questionnaire.md)       | Installed             |
| [Radio Group](radio-group.md)           | Installed             |
| [Range Calendar](range-calendar.md)     | Installed             |
| [Resizable](resizable.md)               | Installed             |
| [Scroll Area](scroll-area.md)           | Installed             |
| [Select](select.md)                     | Installed             |
| [Separator](separator.md)               | Installed             |
| [Sheet](sheet.md)                       | Installed             |
| [Sidebar](sidebar.md)                   | Installed             |
| [Skeleton](skeleton.md)                 | Installed             |
| [Slider](slider.md)                     | Installed             |
| [Sonner](sonner.md)                     | Installed             |
| [Spinner](spinner.md)                   | Installed             |
| [Switch](switch.md)                     | Installed             |
| [Table](table.md)                       | Installed             |
| [Tabs](tabs.md)                         | Installed             |
| [Textarea](textarea.md)                 | Installed             |
| [Toggle](toggle.md)                     | Installed             |
| [Toggle Group](toggle-group.md)         | Installed             |
| [Tooltip](tooltip.md)                   | Installed             |
| [Typography](typography.md)             | Composition / styling |

## Project conventions

- Use Svelte 5 runes and snippets as shown in the examples.
- Use Inertia `Link` and generated route helpers for application navigation, and Inertia `Form` for server mutations.
- Label icon-only controls and connect every form `Label for` to the control’s `id`.
- The project’s `components.json` selects the shadcn-svelte `nova` style; components are local source files, not a single runtime package.
- For page and layout setup, see the [frontend component guide](../frontend-components.md).
