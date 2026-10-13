<script lang="ts">
    import type { Component } from 'svelte';
    import { toast } from 'svelte-sonner';

    let { type, ui }: { type: string; ui: Record<string, Component> } = $props();
    let checked = $state(false);
    let DataTablePreview = $state<Component | null>(null);

    $effect(() => {
        if (type === 'data-table') void import('./DataTablePreview.svelte').then((module) => DataTablePreview = module.default);
    });
</script>

{#if type === 'accordion'}
    <ui.Accordion type="single" collapsible class="max-w-md"><ui.AccordionItem value="item-1"><ui.AccordionTrigger>What is this?</ui.AccordionTrigger><ui.AccordionContent>An accordion item opens to show more information.</ui.AccordionContent></ui.AccordionItem></ui.Accordion>
{:else if type === 'alert'}
    <ui.Alert><ui.AlertTitle>Heads up</ui.AlertTitle><ui.AlertDescription>This is an alert message.</ui.AlertDescription></ui.Alert>
{:else if type === 'alert-dialog'}
    <ui.AlertDialog><ui.AlertDialogTrigger class="rounded-md border px-3 py-2">Open alert dialog</ui.AlertDialogTrigger><ui.AlertDialogContent><ui.AlertDialogHeader><ui.AlertDialogTitle>Continue?</ui.AlertDialogTitle><ui.AlertDialogDescription>This is an alert dialog.</ui.AlertDialogDescription></ui.AlertDialogHeader><ui.AlertDialogFooter><ui.AlertDialogCancel>Cancel</ui.AlertDialogCancel><ui.AlertDialogAction>Continue</ui.AlertDialogAction></ui.AlertDialogFooter></ui.AlertDialogContent></ui.AlertDialog>
{:else if type === 'aspect-ratio'}
    <ui.AspectRatio ratio={16 / 9} class="max-w-sm rounded-lg bg-muted flex items-center justify-center">16:9</ui.AspectRatio>
{:else if type === 'attachment'}
    <ui.Attachment><ui.AttachmentContent><ui.AttachmentTitle>design.pdf</ui.AttachmentTitle><ui.AttachmentDescription>Example attachment</ui.AttachmentDescription></ui.AttachmentContent></ui.Attachment>
{:else if type === 'avatar'}
    <ui.Avatar><ui.AvatarFallback>UI</ui.AvatarFallback></ui.Avatar>
{:else if type === 'badge'}
    <div class="flex gap-2"><ui.Badge>Default</ui.Badge><ui.Badge variant="secondary">Secondary</ui.Badge><ui.Badge variant="outline">Outline</ui.Badge></div>
{:else if type === 'breadcrumb'}
    <ui.Breadcrumb><ui.BreadcrumbList><ui.BreadcrumbItem><ui.BreadcrumbLink href="/ui">UI</ui.BreadcrumbLink></ui.BreadcrumbItem><ui.BreadcrumbSeparator /><ui.BreadcrumbItem><ui.BreadcrumbPage>Breadcrumb</ui.BreadcrumbPage></ui.BreadcrumbItem></ui.BreadcrumbList></ui.Breadcrumb>
{:else if type === 'bubble'}
    <ui.Bubble><ui.BubbleContent>Hello from the bubble component.</ui.BubbleContent></ui.Bubble>
{:else if type === 'button'}
    <div class="flex flex-wrap gap-2"><ui.Button>Default</ui.Button><ui.Button variant="secondary">Secondary</ui.Button><ui.Button variant="outline">Outline</ui.Button></div>
{:else if type === 'button-group'}
    <ui.ButtonGroup><button type="button" class="rounded-l-md border px-3 py-2">Left</button><button type="button" class="rounded-r-md border px-3 py-2">Right</button></ui.ButtonGroup>
{:else if type === 'calendar'}
    <ui.Calendar />
{:else if type === 'card'}
    <ui.Card class="max-w-sm"><ui.CardHeader><ui.CardTitle>Example card</ui.CardTitle><ui.CardDescription>A short description.</ui.CardDescription></ui.CardHeader><ui.CardContent>Card content goes here.</ui.CardContent></ui.Card>
{:else if type === 'carousel'}
    <ui.Carousel class="mx-auto max-w-xs"><ui.CarouselContent>{#each [1, 2, 3] as number}<ui.CarouselItem><div class="flex aspect-video items-center justify-center rounded-lg bg-muted text-2xl">{number}</div></ui.CarouselItem>{/each}</ui.CarouselContent><ui.CarouselPrevious /><ui.CarouselNext /></ui.Carousel>
{:else if type === 'chart'}
    <ui.ChartContainer config={{ sample: { label: 'Sample', color: 'var(--chart-1)' } }} class="max-w-sm"><div class="flex h-full w-full items-end justify-center gap-4 p-6">{#each [40, 70, 55, 90] as height}<div class="w-10 rounded-t bg-primary" style={`height:${height}%`}></div>{/each}</div></ui.ChartContainer>
{:else if type === 'checkbox'}
    <label class="flex items-center gap-2"><ui.Checkbox bind:checked /> Enable notifications</label>
{:else if type === 'collapsible'}
    <ui.Collapsible class="max-w-sm"><ui.CollapsibleTrigger class="rounded-md border px-3 py-2">Show details</ui.CollapsibleTrigger><ui.CollapsibleContent class="pt-3">These details can be expanded and collapsed.</ui.CollapsibleContent></ui.Collapsible>
{:else if type === 'command'}
    <ui.Command class="max-w-sm rounded-lg border"><ui.CommandInput placeholder="Search commands" /><ui.CommandList><ui.CommandEmpty>No results.</ui.CommandEmpty><ui.CommandGroup heading="Suggestions"><ui.CommandItem value="profile">Profile</ui.CommandItem><ui.CommandItem value="settings">Settings</ui.CommandItem></ui.CommandGroup></ui.CommandList></ui.Command>
{:else if type === 'context-menu'}
    <ui.ContextMenu><ui.ContextMenuTrigger><div class="rounded-lg border border-dashed p-8 text-center">Right-click here</div></ui.ContextMenuTrigger><ui.ContextMenuContent><ui.ContextMenuItem>Open</ui.ContextMenuItem><ui.ContextMenuItem>Copy</ui.ContextMenuItem></ui.ContextMenuContent></ui.ContextMenu>
{:else if type === 'data-table'}
    {#if DataTablePreview}<DataTablePreview />{/if}
{:else if type === 'dialog'}
    <ui.Dialog><ui.DialogTrigger class="rounded-md border px-3 py-2">Open dialog</ui.DialogTrigger><ui.DialogContent><ui.DialogHeader><ui.DialogTitle>Example dialog</ui.DialogTitle><ui.DialogDescription>Dialog content goes here.</ui.DialogDescription></ui.DialogHeader></ui.DialogContent></ui.Dialog>
{:else if type === 'drawer'}
    <ui.Drawer><ui.DrawerTrigger class="rounded-md border px-3 py-2">Open drawer</ui.DrawerTrigger><ui.DrawerContent><ui.DrawerHeader><ui.DrawerTitle>Example drawer</ui.DrawerTitle><ui.DrawerDescription>Drawer content goes here.</ui.DrawerDescription></ui.DrawerHeader></ui.DrawerContent></ui.Drawer>
{:else if type === 'dropdown-menu'}
    <ui.DropdownMenu><ui.DropdownMenuTrigger class="rounded-md border px-3 py-2">Open menu</ui.DropdownMenuTrigger><ui.DropdownMenuContent><ui.DropdownMenuItem>Profile</ui.DropdownMenuItem><ui.DropdownMenuItem>Settings</ui.DropdownMenuItem></ui.DropdownMenuContent></ui.DropdownMenu>
{:else if type === 'empty'}
    <ui.Empty><ui.EmptyHeader><ui.EmptyTitle>Nothing here yet</ui.EmptyTitle><ui.EmptyDescription>Content will appear here when available.</ui.EmptyDescription></ui.EmptyHeader></ui.Empty>
{:else if type === 'field'}
    <ui.Field class="max-w-sm"><ui.FieldLabel for="ui-field">Email</ui.FieldLabel><input id="ui-field" type="email" placeholder="you@example.com" class="w-full rounded-md border px-3 py-2" /><ui.FieldDescription>We will use this address to contact you.</ui.FieldDescription></ui.Field>
{:else if type === 'hover-card'}
    <ui.HoverCard><ui.HoverCardTrigger class="underline">Hover over this link</ui.HoverCardTrigger><ui.HoverCardContent>More information appears on hover.</ui.HoverCardContent></ui.HoverCard>
{:else if type === 'input'}
    <ui.Input aria-label="Example input" placeholder="Type something" class="max-w-sm" />
{:else if type === 'input-group'}
    <ui.InputGroup class="max-w-sm"><ui.InputGroupInput aria-label="Search" placeholder="Search" /><ui.InputGroupAddon>⌕</ui.InputGroupAddon></ui.InputGroup>
{:else if type === 'input-otp'}
    <ui.InputOTP maxlength={6}>{#snippet children({ cells })}<ui.InputOTPGroup>{#each cells as cell}<ui.InputOTPSlot {cell} />{/each}</ui.InputOTPGroup>{/snippet}</ui.InputOTP>
{:else if type === 'item'}
    <ui.Item class="max-w-sm"><ui.ItemContent><ui.ItemTitle>Example item</ui.ItemTitle><ui.ItemDescription>Supporting text for this item.</ui.ItemDescription></ui.ItemContent></ui.Item>
{:else if type === 'kbd'}
    <p>Press <ui.Kbd>Ctrl</ui.Kbd> + <ui.Kbd>K</ui.Kbd></p>
{:else if type === 'label'}
    <div class="flex items-center gap-3"><ui.Label for="ui-label">Name</ui.Label><input id="ui-label" class="rounded-md border px-3 py-2" /></div>
{:else if type === 'marker'}
    <ui.Marker variant="separator"><ui.MarkerContent>Today</ui.MarkerContent></ui.Marker>
{:else if type === 'menubar'}
    <ui.Menubar><ui.MenubarMenu><ui.MenubarTrigger>File</ui.MenubarTrigger><ui.MenubarContent><ui.MenubarItem>New</ui.MenubarItem><ui.MenubarItem>Open</ui.MenubarItem></ui.MenubarContent></ui.MenubarMenu></ui.Menubar>
{:else if type === 'message'}
    <ui.Message><ui.MessageContent><ui.MessageHeader>Assistant</ui.MessageHeader><ui.MessageFooter>Just now</ui.MessageFooter></ui.MessageContent></ui.Message>
{:else if type === 'message-scroller'}
    <ui.MessageScrollerProvider><ui.MessageScroller class="h-32 max-w-sm rounded-lg border"><ui.MessageScrollerViewport><ui.MessageScrollerContent>{#each [1, 2, 3, 4, 5] as number}<ui.MessageScrollerItem class="p-2">Message {number}</ui.MessageScrollerItem>{/each}</ui.MessageScrollerContent></ui.MessageScrollerViewport><ui.MessageScrollerButton /></ui.MessageScroller></ui.MessageScrollerProvider>
{:else if type === 'native-select'}
    <ui.NativeSelect aria-label="Example select"><ui.NativeSelectOption value="one">First option</ui.NativeSelectOption><ui.NativeSelectOption value="two">Second option</ui.NativeSelectOption></ui.NativeSelect>
{:else if type === 'navigation-menu'}
    <ui.NavigationMenuRoot><ui.NavigationMenuList><ui.NavigationMenuItem><ui.NavigationMenuLink href="/ui">Components</ui.NavigationMenuLink></ui.NavigationMenuItem></ui.NavigationMenuList></ui.NavigationMenuRoot>
{:else if type === 'pagination'}
    <ui.Pagination count={50} perPage={10}>{#snippet children({ pages })}<ui.PaginationContent><ui.PaginationPrevious />{#each pages as page}<ui.PaginationItem><ui.PaginationLink {page}>{page.value}</ui.PaginationLink></ui.PaginationItem>{/each}<ui.PaginationNext /></ui.PaginationContent>{/snippet}</ui.Pagination>
{:else if type === 'popover'}
    <ui.Popover><ui.PopoverTrigger class="rounded-md border px-3 py-2">Open popover</ui.PopoverTrigger><ui.PopoverContent><ui.PopoverHeader><ui.PopoverTitle>Popover</ui.PopoverTitle><ui.PopoverDescription>More information here.</ui.PopoverDescription></ui.PopoverHeader></ui.PopoverContent></ui.Popover>
{:else if type === 'progress'}
    <ui.Progress value={65} class="max-w-sm" />
{:else if type === 'questionnaire'}
    <ui.Questionnaire><ui.QuestionnaireItem name="example"><ui.QuestionnaireTitle>Which option do you prefer?</ui.QuestionnaireTitle><ui.QuestionnaireDescription>Select one answer.</ui.QuestionnaireDescription><ui.QuestionnaireChoices><ui.QuestionnaireChoice value="first">First option</ui.QuestionnaireChoice><ui.QuestionnaireChoice value="second">Second option</ui.QuestionnaireChoice></ui.QuestionnaireChoices></ui.QuestionnaireItem></ui.Questionnaire>
{:else if type === 'radio-group'}
    <ui.RadioGroup value="one"><div class="flex items-center gap-2"><ui.RadioGroupItem value="one" id="radio-one" /><label for="radio-one">First</label></div><div class="flex items-center gap-2"><ui.RadioGroupItem value="two" id="radio-two" /><label for="radio-two">Second</label></div></ui.RadioGroup>
{:else if type === 'range-calendar'}
    <ui.RangeCalendar />
{:else if type === 'resizable'}
    <ui.ResizablePaneGroup direction="horizontal" class="min-h-32 max-w-md rounded-lg border"><ui.ResizablePane defaultSize={50}><div class="p-4">Left</div></ui.ResizablePane><ui.ResizableHandle withHandle /><ui.ResizablePane defaultSize={50}><div class="p-4">Right</div></ui.ResizablePane></ui.ResizablePaneGroup>
{:else if type === 'scroll-area'}
    <ui.ScrollArea class="h-32 max-w-sm rounded-lg border p-3"><div class="space-y-3">{#each [1, 2, 3, 4, 5, 6] as number}<p>Scrollable item {number}</p>{/each}</div></ui.ScrollArea>
{:else if type === 'select'}
    <ui.Select><ui.SelectTrigger class="max-w-sm"><ui.SelectValue placeholder="Choose an option" /></ui.SelectTrigger><ui.SelectContent><ui.SelectItem value="one">First option</ui.SelectItem><ui.SelectItem value="two">Second option</ui.SelectItem></ui.SelectContent></ui.Select>
{:else if type === 'separator'}
    <div class="max-w-sm space-y-3"><p>Above the separator</p><ui.Separator /><p>Below the separator</p></div>
{:else if type === 'sheet'}
    <ui.Sheet><ui.SheetTrigger class="rounded-md border px-3 py-2">Open sheet</ui.SheetTrigger><ui.SheetContent><ui.SheetHeader><ui.SheetTitle>Example sheet</ui.SheetTitle><ui.SheetDescription>Sheet content goes here.</ui.SheetDescription></ui.SheetHeader></ui.SheetContent></ui.Sheet>
{:else if type === 'sidebar'}
    <ui.SidebarGroup class="max-w-xs rounded-lg border"><ui.SidebarGroupLabel>Example menu</ui.SidebarGroupLabel><ui.SidebarMenu><ui.SidebarMenuItem><ui.SidebarMenuButton>Dashboard</ui.SidebarMenuButton></ui.SidebarMenuItem><ui.SidebarMenuItem><ui.SidebarMenuButton>Settings</ui.SidebarMenuButton></ui.SidebarMenuItem></ui.SidebarMenu></ui.SidebarGroup>
{:else if type === 'skeleton'}
    <div class="max-w-sm space-y-3"><ui.Skeleton class="h-4 w-3/4" /><ui.Skeleton class="h-4 w-1/2" /><ui.Skeleton class="h-20 w-full" /></div>
{:else if type === 'slider'}
    <ui.Slider value={[50]} class="max-w-sm" />
{:else if type === 'sonner'}
    <button type="button" class="rounded-md border px-3 py-2" onclick={() => toast('Example notification')}>Show toast</button>
{:else if type === 'spinner'}
    <ui.Spinner />
{:else if type === 'switch'}
    <label class="flex items-center gap-2"><ui.Switch bind:checked /> Enable setting</label>
{:else if type === 'table'}
    <ui.Table><ui.TableHeader><ui.TableRow><ui.TableHead>Name</ui.TableHead><ui.TableHead>Status</ui.TableHead></ui.TableRow></ui.TableHeader><ui.TableBody><ui.TableRow><ui.TableCell>Example</ui.TableCell><ui.TableCell>Active</ui.TableCell></ui.TableRow></ui.TableBody></ui.Table>
{:else if type === 'tabs'}
    <ui.Tabs value="one" class="max-w-sm"><ui.TabsList><ui.TabsTrigger value="one">First</ui.TabsTrigger><ui.TabsTrigger value="two">Second</ui.TabsTrigger></ui.TabsList><ui.TabsContent value="one">First tab content</ui.TabsContent><ui.TabsContent value="two">Second tab content</ui.TabsContent></ui.Tabs>
{:else if type === 'textarea'}
    <ui.Textarea aria-label="Example text area" placeholder="Write a message" class="max-w-sm" />
{:else if type === 'toggle'}
    <ui.Toggle aria-label="Toggle bold">Bold</ui.Toggle>
{:else if type === 'toggle-group'}
    <ui.ToggleGroup type="single"><ui.ToggleGroupItem value="left">Left</ui.ToggleGroupItem><ui.ToggleGroupItem value="center">Center</ui.ToggleGroupItem><ui.ToggleGroupItem value="right">Right</ui.ToggleGroupItem></ui.ToggleGroup>
{:else if type === 'tooltip'}
    <ui.TooltipProvider><ui.Tooltip><ui.TooltipTrigger class="rounded-md border px-3 py-2">Hover for tooltip</ui.TooltipTrigger><ui.TooltipContent>Helpful detail</ui.TooltipContent></ui.Tooltip></ui.TooltipProvider>
{:else}
    <p class="text-muted-foreground text-sm">See the available exports below.</p>
{/if}
