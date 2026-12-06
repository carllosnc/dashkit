export interface ComponentConfig {
  name: string;
  files: string[];
  dependencies?: string[]; // NPM dependencies
  registryDependencies?: string[]; // Other dashkit components
}

export const registry: Record<string, ComponentConfig> = {
  accordion: {
    name: 'Accordion',
    files: [
      'src/dashkit/Accordion/Accordion.tsx',
      'src/dashkit/Accordion/AccordionItem.tsx',
      'src/dashkit/Accordion/AccordionTrigger.tsx',
      'src/dashkit/Accordion/AccordionContent.tsx',
      'src/dashkit/Accordion/AccordionContext.ts',
      'src/dashkit/Accordion/Accordion.test.tsx',
      'src/dashkit/Accordion/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge', 'react-icons'],
  },
  alert: {
    name: 'Alert',
    files: [
      'src/dashkit/Alert/Alert.tsx',
      'src/dashkit/Alert/Alert.test.tsx',
      'src/dashkit/Alert/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority', 'react-icons'],
  },
  'alert-dialog': {
    name: 'AlertDialog',
    files: [
      'src/dashkit/AlertDialog/AlertDialog.tsx',
      'src/dashkit/AlertDialog/AlertDialog.test.tsx',
      'src/dashkit/AlertDialog/index.ts'
    ],
    registryDependencies: ['backdrop', 'button'],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge', 'react-icons'],
  },
  avatar: {
    name: 'Avatar',
    files: [
      'src/dashkit/Avatar/Avatar.tsx',
      'src/dashkit/Avatar/AvatarGroup.tsx',
      'src/dashkit/Avatar/Avatar.test.tsx',
      'src/dashkit/Avatar/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  badge: {
    name: 'Badge',
    files: [
      'src/dashkit/Badge/Badge.tsx',
      'src/dashkit/Badge/FloatBadge.tsx',
      'src/dashkit/Badge/Badge.test.tsx',
      'src/dashkit/Badge/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  floatbadge: {
    name: 'FloatBadge',
    files: ['src/dashkit/Badge/FloatBadge.tsx'],
    dependencies: ['clsx', 'tailwind-merge'],
    registryDependencies: ['badge'],
  },
  'bar-list': {
    name: 'BarList',
    files: [
      'src/dashkit/BarList/BarList.tsx',
      'src/dashkit/BarList/BarList.test.tsx',
      'src/dashkit/BarList/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge'],
  },
  'bento-grid': {
    name: 'BentoGrid',
    files: [
      'src/dashkit/BentoGrid/BentoGrid.tsx',
      'src/dashkit/BentoGrid/BentoGrid.test.tsx',
      'src/dashkit/BentoGrid/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  'page-header': {
    name: 'PageHeader',
    files: [
      'src/dashkit/PageHeader/PageHeader.tsx',
      'src/dashkit/PageHeader/PageHeader.test.tsx',
      'src/dashkit/PageHeader/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge'],
  },
  button: {
    name: 'Button',
    files: [
      'src/dashkit/Button/Button.tsx',
      'src/dashkit/Button/Button.test.tsx',
      'src/dashkit/Button/index.ts'
    ],
    registryDependencies: ['spinner'],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  card: {
    name: 'Card',
    files: [
      'src/dashkit/Card/Card.tsx',
      'src/dashkit/Card/CardHeader.tsx',
      'src/dashkit/Card/CardContent.tsx',
      'src/dashkit/Card/CardFooter.tsx',
      'src/dashkit/Card/Card.test.tsx',
      'src/dashkit/Card/index.ts'
    ],
    registryDependencies: ['badge', 'button'],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  chip: {
    name: 'Chip',
    files: [
      'src/dashkit/Chip/Chip.tsx',
      'src/dashkit/Chip/Chip.test.tsx',
      'src/dashkit/Chip/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  code: {
    name: 'Code',
    files: [
      'src/dashkit/Code/Code.tsx',
      'src/dashkit/Code/highlight.ts',
      'src/dashkit/Code/Code.test.tsx',
      'src/dashkit/Code/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'react-icons'],
  },
  'code-block': {
    name: 'CodeBlock',
    files: [
      'src/dashkit/CodeBlock/CodeBlock.tsx',
      'src/dashkit/CodeBlock/CodeBlock.test.tsx',
      'src/dashkit/CodeBlock/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'react-icons'],
  },
  checkbox: {
    name: 'Checkbox',
    files: [
      'src/dashkit/Checkbox/Checkbox.tsx',
      'src/dashkit/Checkbox/Checkbox.test.tsx',
      'src/dashkit/Checkbox/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge'],
  },
  drawer: {
    name: 'Drawer',
    files: [
      'src/dashkit/Drawer/Drawer.tsx',
      'src/dashkit/Drawer/useDrawer.ts',
      'src/dashkit/Drawer/Drawer.test.tsx',
      'src/dashkit/Drawer/index.ts'
    ],
    registryDependencies: ['backdrop'],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge', 'class-variance-authority', 'react-icons'],
  },
  'empty-state': {
    name: 'EmptyState',
    files: [
      'src/dashkit/EmptyState/EmptyState.tsx',
      'src/dashkit/EmptyState/EmptyState.test.tsx',
      'src/dashkit/EmptyState/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  dropdown: {
    name: 'Dropdown',
    files: [
      'src/dashkit/Dropdown/Dropdown.tsx',
      'src/dashkit/Dropdown/DropdownContent.tsx',
      'src/dashkit/Dropdown/DropdownItem.tsx',
      'src/dashkit/Dropdown/DropdownLabel.tsx',
      'src/dashkit/Dropdown/DropdownSeparator.tsx',
      'src/dashkit/Dropdown/DropdownTrigger.tsx',
      'src/dashkit/Dropdown/useDropdown.ts',
      'src/dashkit/Dropdown/Dropdown.test.tsx',
      'src/dashkit/Dropdown/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'react-icons'],
  },
  imageexpander: {
    name: 'ImageExpander',
    files: [
      'src/dashkit/ImageExpander/ImageExpander.tsx',
      'src/dashkit/ImageExpander/useImageExpander.ts',
      'src/dashkit/ImageExpander/ImageExpander.test.tsx',
      'src/dashkit/ImageExpander/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge', 'react-icons'],
  },
  input: {
    name: 'Input',
    files: [
      'src/dashkit/Input/Input.tsx',
      'src/dashkit/Input/Input.test.tsx',
      'src/dashkit/Input/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  modal: {
    name: 'Modal',
    files: [
      'src/dashkit/Modal/Modal.tsx',
      'src/dashkit/Modal/ModalContent.tsx',
      'src/dashkit/Modal/ModalFooter.tsx',
      'src/dashkit/Modal/ModalHeader.tsx',
      'src/dashkit/Modal/useModal.ts',
      'src/dashkit/Modal/Modal.test.tsx',
      'src/dashkit/Modal/index.ts'
    ],
    registryDependencies: ['backdrop', 'iconbutton'],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  otpinput: {
    name: 'OtpInput',
    files: [
      'src/dashkit/OtpInput/OtpInput.tsx',
      'src/dashkit/OtpInput/useOtpInput.ts',
      'src/dashkit/OtpInput/OtpInput.test.tsx',
      'src/dashkit/OtpInput/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge'],
  },
  radio: {
    name: 'Radio',
    files: [
      'src/dashkit/Radio/Radio.tsx',
      'src/dashkit/Radio/useRadio.ts',
      'src/dashkit/Radio/Radio.test.tsx',
      'src/dashkit/Radio/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge'],
  },
  'radio-card': {
    name: 'RadioCard',
    files: [
      'src/dashkit/RadioCard/RadioCard.tsx',
      'src/dashkit/RadioCard/RadioCard.test.tsx',
      'src/dashkit/RadioCard/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge', 'class-variance-authority', 'react-icons'],
  },
  select: {
    name: 'Select',
    files: [
      'src/dashkit/Select/Select.tsx',
      'src/dashkit/Select/useSelect.ts',
      'src/dashkit/Select/Select.test.tsx',
      'src/dashkit/Select/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority', 'react-icons'],
  },
  switch: {
    name: 'Switch',
    files: [
      'src/dashkit/Switch/Switch.tsx',
      'src/dashkit/Switch/useSwitch.ts',
      'src/dashkit/Switch/Switch.test.tsx',
      'src/dashkit/Switch/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge'],
  },
  slider: {
    name: 'Slider',
    files: [
      'src/dashkit/Slider/Slider.tsx',
      'src/dashkit/Slider/useSlider.ts',
      'src/dashkit/Slider/Slider.test.tsx',
      'src/dashkit/Slider/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge'],
  },
  surface: {
    name: 'Surface',
    files: [
      'src/dashkit/Surface/Surface.tsx',
      'src/dashkit/Surface/Surface.test.tsx',
      'src/dashkit/Surface/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  tabs: {
    name: 'Tabs',
    files: [
      'src/dashkit/Tabs/Tabs.tsx',
      'src/dashkit/Tabs/Tabs.test.tsx',
      'src/dashkit/Tabs/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  toast: {
    name: 'Toast',
    files: [
      'src/dashkit/Toast/Toast.tsx',
      'src/dashkit/Toast/useToast.ts',
      'src/dashkit/Toast/Toast.test.tsx',
      'src/dashkit/Toast/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge'],
  },
  stepper: {
    name: 'Stepper',
    files: [
      'src/dashkit/Stepper/Stepper.tsx',
      'src/dashkit/Stepper/Stepper.test.tsx',
      'src/dashkit/Stepper/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge', 'react-icons'],
  },
  pagination: {
    name: 'Pagination',
    files: [
      'src/dashkit/Pagination/Pagination.tsx',
      'src/dashkit/Pagination/Pagination.test.tsx',
      'src/dashkit/Pagination/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'react-icons', 'framer-motion'],
  },
  spinner: {
    name: 'Spinner',
    files: [
      'src/dashkit/Spinner/Spinner.tsx',
      'src/dashkit/Spinner/Spinner.test.tsx',
      'src/dashkit/Spinner/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge'],
  },
  navbar: {
    name: 'Navbar',
    files: [
      'src/dashkit/Navbar/Navbar.tsx',
      'src/dashkit/Navbar/NavbarActions.tsx',
      'src/dashkit/Navbar/NavbarBrand.tsx',
      'src/dashkit/Navbar/NavbarLinks.tsx',
      'src/dashkit/Navbar/Navbar.test.tsx',
      'src/dashkit/Navbar/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  skeleton: {
    name: 'Skeleton',
    files: [
      'src/dashkit/Skeleton/Skeleton.tsx',
      'src/dashkit/Skeleton/Skeleton.test.tsx',
      'src/dashkit/Skeleton/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  breadcrumb: {
    name: 'Breadcrumb',
    files: [
      'src/dashkit/Breadcrumb/Breadcrumb.tsx',
      'src/dashkit/Breadcrumb/BreadcrumbList.tsx',
      'src/dashkit/Breadcrumb/BreadcrumbItem.tsx',
      'src/dashkit/Breadcrumb/BreadcrumbSeparator.tsx',
      'src/dashkit/Breadcrumb/BreadcrumbEllipsis.tsx',
      'src/dashkit/Breadcrumb/Breadcrumb.test.tsx',
      'src/dashkit/Breadcrumb/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'react-icons'],
  },
  iconbutton: {
    name: 'IconButton',
    files: [
      'src/dashkit/IconButton/IconButton.tsx',
      'src/dashkit/IconButton/IconButton.test.tsx',
      'src/dashkit/IconButton/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  areachart: {
    name: 'AreaChart',
    files: [
      'src/dashkit/AreaChart/AreaChart.tsx',
      'src/dashkit/AreaChart/useAreaChart.ts',
      'src/dashkit/AreaChart/AreaChart.test.tsx',
      'src/dashkit/AreaChart/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge'],
  },
  barchart: {
    name: 'BarChart',
    files: [
      'src/dashkit/BarChart/BarChart.tsx',
      'src/dashkit/BarChart/useBarChart.ts',
      'src/dashkit/BarChart/BarChart.test.tsx',
      'src/dashkit/BarChart/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge'],
  },
  linechart: {
    name: 'LineChart',
    files: [
      'src/dashkit/LineChart/LineChart.tsx',
      'src/dashkit/LineChart/useLineChart.ts',
      'src/dashkit/LineChart/LineChart.test.tsx',
      'src/dashkit/LineChart/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge'],
  },
  piechart: {
    name: 'PieChart',
    files: [
      'src/dashkit/PieChart/PieChart.tsx',
      'src/dashkit/PieChart/usePieChart.ts',
      'src/dashkit/PieChart/PieChart.test.tsx',
      'src/dashkit/PieChart/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge'],
  },
  progressbar: {
    name: 'ProgressBar',
    files: [
      'src/dashkit/ProgressBar/ProgressBar.tsx',
      'src/dashkit/ProgressBar/useProgressBar.ts',
      'src/dashkit/ProgressBar/ProgressBar.test.tsx',
      'src/dashkit/ProgressBar/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  buttongroup: {
    name: 'ButtonGroup',
    files: [
      'src/dashkit/ButtonGroup/ButtonGroup.tsx',
      'src/dashkit/ButtonGroup/ButtonGroup.test.tsx',
      'src/dashkit/ButtonGroup/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  combobox: {
    name: 'Combobox',
    files: [
      'src/dashkit/Combobox/Combobox.tsx',
      'src/dashkit/Combobox/useCombobox.ts',
      'src/dashkit/Combobox/Combobox.test.tsx',
      'src/dashkit/Combobox/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge', 'react-icons'],
    registryDependencies: ['chip'],
  },
  commandpalette: {
    name: 'CommandPalette',
    files: [
      'src/dashkit/CommandPalette/CommandPalette.tsx',
      'src/dashkit/CommandPalette/CommandPalette.test.tsx',
      'src/dashkit/CommandPalette/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge', 'react-icons'],
  },
  taginput: {
    name: 'TagInput',
    files: [
      'src/dashkit/TagInput/TagInput.tsx',
      'src/dashkit/TagInput/TagInput.test.tsx',
      'src/dashkit/TagInput/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'react-icons'],
  },
  fileupload: {
    name: 'FileUpload',
    files: [
      'src/dashkit/FileUpload/FileUpload.tsx',
      'src/dashkit/FileUpload/FileUpload.test.tsx',
      'src/dashkit/FileUpload/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'react-icons'],
  },
  divider: {
    name: 'Divider',
    files: [
      'src/dashkit/Divider/Divider.tsx',
      'src/dashkit/Divider/Divider.test.tsx',
      'src/dashkit/Divider/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  sidebar: {
    name: 'Sidebar',
    files: [
      'src/dashkit/Sidebar/Sidebar.tsx',
      'src/dashkit/Sidebar/useSidebar.ts',
      'src/dashkit/Sidebar/SidebarContext.tsx',
      'src/dashkit/Sidebar/Sidebar.test.tsx',
      'src/dashkit/Sidebar/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge', 'react-icons'],
    registryDependencies: ['iconbutton', 'tooltip', 'backdrop'],
  },
  'float-action-menu': {
    name: 'FloatActionMenu',
    files: [
      'src/dashkit/FloatActionMenu/FloatActionMenu.tsx',
      'src/dashkit/FloatActionMenu/useFloatActionMenu.ts',
      'src/dashkit/FloatActionMenu/FloatActionMenu.test.tsx',
      'src/dashkit/FloatActionMenu/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge', 'react-icons'],
    registryDependencies: ['iconbutton'],
  },
  textarea: {
    name: 'Textarea',
    files: [
      'src/dashkit/Textarea/Textarea.tsx',
      'src/dashkit/Textarea/useTextarea.ts',
      'src/dashkit/Textarea/Textarea.test.tsx',
      'src/dashkit/Textarea/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge'],
  },
  datepicker: {
    name: 'DatePicker',
    files: [
      'src/dashkit/DatePicker/DatePicker.tsx',
      'src/dashkit/DatePicker/useDatePicker.ts',
      'src/dashkit/DatePicker/DatePicker.test.tsx',
      'src/dashkit/DatePicker/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'react-icons'],
  },
  'date-range-picker': {
    name: 'DateRangePicker',
    files: [
      'src/dashkit/DateRangePicker/DateRangePicker.tsx',
      'src/dashkit/DateRangePicker/useDateRangePicker.ts',
      'src/dashkit/DateRangePicker/DateRangePicker.test.tsx',
      'src/dashkit/DateRangePicker/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'react-icons'],
    registryDependencies: ['datepicker'],
  },
  table: {
    name: 'Table',
    files: [
      'src/dashkit/Table/Table.tsx',
      'src/dashkit/Table/Table.test.tsx',
      'src/dashkit/Table/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'react-icons'],
  },
  animatenumber: {
    name: 'AnimateNumber',
    files: [
      'src/dashkit/AnimateNumber/AnimateNumber.tsx',
      'src/dashkit/AnimateNumber/Digit.tsx',
      'src/dashkit/AnimateNumber/AnimateNumber.test.tsx',
      'src/dashkit/AnimateNumber/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge'],
  },
  circularprogress: {
    name: 'CircularProgress',
    files: [
      'src/dashkit/CircularProgress/CircularProgress.tsx',
      'src/dashkit/CircularProgress/CircularProgress.test.tsx',
      'src/dashkit/CircularProgress/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge'],
  },
  dock: {
    name: 'Dock',
    files: [
      'src/dashkit/Dock/Dock.tsx',
      'src/dashkit/Dock/DockItem.tsx',
      'src/dashkit/Dock/Dock.test.tsx',
      'src/dashkit/Dock/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge'],
  },
  popover: {
    name: 'Popover',
    files: [
      'src/dashkit/Popover/Popover.tsx',
      'src/dashkit/Popover/PopoverContent.tsx',
      'src/dashkit/Popover/PopoverTrigger.tsx',
      'src/dashkit/Popover/usePopover.ts',
      'src/dashkit/Popover/Popover.test.tsx',
      'src/dashkit/Popover/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge'],
  },
  tooltip: {
    name: 'Tooltip',
    files: [
      'src/dashkit/Tooltip/Tooltip.tsx',
      'src/dashkit/Tooltip/Tooltip.test.tsx',
      'src/dashkit/Tooltip/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge'],
  },
  systemlogs: {
    name: 'SystemLogs',
    files: [
      'src/dashkit/SystemLogs/SystemLogs.tsx',
      'src/dashkit/SystemLogs/SystemLogs.test.tsx',
      'src/dashkit/SystemLogs/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'react-icons'],
    registryDependencies: ['badge'],
  },
  datefield: {
    name: 'DateField',
    files: [
      'src/dashkit/DateField/DateField.tsx',
      'src/dashkit/DateField/useDateField.ts',
      'src/dashkit/DateField/DateField.test.tsx',
      'src/dashkit/DateField/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge'],
  },
  'navigation-menu': {
    name: 'NavigationMenu',
    files: [
      'src/dashkit/NavigationMenu/NavigationMenu.tsx',
      'src/dashkit/NavigationMenu/NavigationMenuContent.tsx',
      'src/dashkit/NavigationMenu/NavigationMenuContext.tsx',
      'src/dashkit/NavigationMenu/NavigationMenuItem.tsx',
      'src/dashkit/NavigationMenu/NavigationMenuLink.tsx',
      'src/dashkit/NavigationMenu/NavigationMenuList.tsx',
      'src/dashkit/NavigationMenu/NavigationMenuTrigger.tsx',
      'src/dashkit/NavigationMenu/NavigationMenuViewport.tsx',
      'src/dashkit/NavigationMenu/useNavigationMenu.ts',
      'src/dashkit/NavigationMenu/useNavigationMenuViewport.ts',
      'src/dashkit/NavigationMenu/NavigationMenu.test.tsx',
      'src/dashkit/NavigationMenu/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge', 'react-icons'],
  },
  backdrop: {
    name: 'Backdrop',
    files: [
      'src/dashkit/Backdrop/Backdrop.tsx',
      'src/dashkit/Backdrop/Backdrop.test.tsx',
      'src/dashkit/Backdrop/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge'],
  },
  scrollarea: {
    name: 'ScrollArea',
    files: [
      'src/dashkit/ScrollArea/ScrollArea.tsx',
      'src/dashkit/ScrollArea/ScrollArea.test.tsx',
      'src/dashkit/ScrollArea/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'class-variance-authority'],
  },
  statscard: {
    name: 'StatsCard',
    files: [
      'src/dashkit/StatsCard/StatsCard.tsx',
      'src/dashkit/StatsCard/StatsCard.test.tsx',
      'src/dashkit/StatsCard/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge'],
    registryDependencies: ['card', 'animatenumber', 'divider'],
  },
  colorpicker: {
    name: 'ColorPicker',
    files: [
      'src/dashkit/ColorPicker/ColorPicker.tsx',
      'src/dashkit/ColorPicker/ColorPicker.test.tsx',
      'src/dashkit/ColorPicker/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge', 'react-icons'],
    registryDependencies: ['popover', 'input'],
  },
  copyfield: {
    name: 'CopyField',
    files: [
      'src/dashkit/CopyField/CopyField.tsx',
      'src/dashkit/CopyField/CopyField.test.tsx',
      'src/dashkit/CopyField/index.ts'
    ],
    dependencies: ['clsx', 'tailwind-merge'],
    registryDependencies: ['input', 'iconbutton', 'toast'],
  },
  listtile: {
    name: 'ListTile',
    files: [
      'src/dashkit/ListTile/ListTile.tsx',
      'src/dashkit/ListTile/ListTile.test.tsx',
      'src/dashkit/ListTile/index.ts'
    ],
    dependencies: ['framer-motion', 'clsx', 'tailwind-merge'],
  }
};
