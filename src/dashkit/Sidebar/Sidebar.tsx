import * as React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../utils/cn';
import { motion, AnimatePresence } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';
import { FiMenu, FiChevronDown, FiX } from 'react-icons/fi';
import { IconButton } from '../IconButton/IconButton';
import { Backdrop } from '../Backdrop/Backdrop';
import { lockBodyScroll } from '../utils/scrollLock';
import { useFocusTrap } from '../utils/useFocusTrap';
import { SidebarContext, useSidebar } from './SidebarContext';
import { useSidebarState, type UseSidebarProps } from './useSidebar';
import { Tooltip, TooltipTrigger, TooltipContent } from '../Tooltip/Tooltip';

export interface SidebarProviderProps extends UseSidebarProps {
  children: React.ReactNode;
}

export function SidebarProvider({
  children,
  defaultOpen,
  open,
  onOpenChange,
  defaultOpenMobile,
  openMobile,
  onOpenMobileChange,
  mobileBreakpoint,
}: SidebarProviderProps) {
  const state = useSidebarState({
    defaultOpen,
    open,
    onOpenChange,
    defaultOpenMobile,
    openMobile,
    onOpenMobileChange,
    mobileBreakpoint,
  });

  return (
    <SidebarContext.Provider value={state}>
      {children}
    </SidebarContext.Provider>
  );
}

export interface SidebarProps extends
  Omit<HTMLMotionProps<'aside'>, 'children' | 'defaultValue'> {
  children: React.ReactNode;
  /** @default true */
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** @default 272 */
  width?: number;
  /** @default 72 */
  collapsedWidth?: number;
  /** @default true */
  responsive?: boolean;
  /** @default false */
  defaultOpenMobile?: boolean;
  openMobile?: boolean;
  onOpenMobileChange?: (open: boolean) => void;
  /** @default 768 */
  mobileBreakpoint?: number;
}

/**
 * Compound collapsible application sidebar (`children` inside `SidebarProvider`, using `SidebarContent`, `SidebarSection`, `SidebarItem`).
 *
 * @example
 * ```tsx
 * <SidebarProvider>
 *   <Sidebar>
 *     <SidebarContent>
 *       <SidebarSection title="Menu">
 *         <SidebarItem label="Dashboard" active />
 *       </SidebarSection>
 *     </SidebarContent>
 *   </Sidebar>
 * </SidebarProvider>
 * ```
 */
export const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(
  function Sidebar(
    {
      className,
      children,
      defaultOpen = true,
      open: controlledOpen,
      onOpenChange,
      defaultOpenMobile = false,
      openMobile: controlledOpenMobile,
      onOpenMobileChange,
      width = 272,
      collapsedWidth = 72,
      responsive = true,
      mobileBreakpoint = 768,
      ...props
    },
    ref
  ) {
    const parentContext = React.useContext(SidebarContext);

    const localState = useSidebarState({
      defaultOpen,
      open: controlledOpen,
      onOpenChange,
      defaultOpenMobile,
      openMobile: controlledOpenMobile,
      onOpenMobileChange,
      mobileBreakpoint,
    });

    const activeContext = parentContext ?? localState;
    const { isOpen, isMobile, openMobile, setOpenMobile } = activeContext;

    const isMobileMode = responsive && isMobile;
    const mobileDrawerRef = useFocusTrap<HTMLElement>(isMobileMode && openMobile);

    React.useEffect(() => {
      if (!isMobileMode || !openMobile) return;
      return lockBodyScroll();
    }, [isMobileMode, openMobile]);

    React.useEffect(() => {
      if (!isMobileMode || !openMobile) return;
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setOpenMobile(false);
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isMobileMode, openMobile, setOpenMobile]);

    const desktopElement = (
      <motion.aside
        ref={ref as React.Ref<HTMLDivElement>}
        data-slot="sidebar"
        initial={false}
        animate={{
          width: isOpen ? width : collapsedWidth
        }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 30,
          mass: 0.8
        }}
        className={cn('h-[100dvh] flex flex-col bg-card relative z-[40]', className)}
        {...props}
      >
        {children}
      </motion.aside>
    );

    const mobilePortal = isMobileMode && typeof document !== 'undefined' ? (
      createPortal(
        <AnimatePresence>
          {openMobile && (
            <div data-slot="sidebar-portal" className="fixed inset-0 z-[1100] isolate overflow-hidden">
              <Backdrop
                show={true}
                blur={true}
                fixed={false}
                onClick={() => setOpenMobile(false)}
              />
              <motion.aside
                ref={(node) => {
                  mobileDrawerRef.current = node;
                  if (typeof ref === 'function') ref(node);
                  else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = node;
                }}
                data-slot="sidebar"
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{
                  type: 'spring',
                  damping: 28,
                  stiffness: 300,
                }}
                className={cn('fixed inset-y-0 left-0 z-[1110] h-[100dvh] w-[280px] max-w-[85vw] shadow-2xl bg-card flex flex-col', className)}
                role="dialog"
                aria-modal="true"
                aria-label="Navigation sidebar"
                {...props}
              >
                {children}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )
    ) : null;

    const content = isMobileMode ? mobilePortal : desktopElement;

    if (parentContext) {
      return content;
    }

    return (
      <SidebarContext.Provider value={localState}>
        {content}
      </SidebarContext.Provider>
    );
  }
);

Sidebar.displayName = 'Sidebar';

export interface SidebarTriggerProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
  icon?: React.ReactNode;
  /** @default 'sm' */
  size?: 'sm' | 'md' | 'lg';
  /** Render a custom trigger element (e.g. `<Button>` or custom control) wired to sidebar toggle state. @default false */
  asChild?: boolean;
}

export const SidebarTrigger = React.forwardRef<HTMLButtonElement, SidebarTriggerProps>(
  function SidebarTrigger({ icon, size = 'sm', asChild = false, children, className, onClick, ...props }, ref) {
    const { toggle, isOpen, isMobile, openMobile } = useSidebar();
    const activeOpen = isMobile ? openMobile : isOpen;
    const defaultAriaLabel = activeOpen ? 'Collapse sidebar' : 'Expand sidebar';

    if (asChild && React.isValidElement(children)) {
      const child = children as React.ReactElement<React.ButtonHTMLAttributes<HTMLElement> & { 'data-state'?: string; 'data-slot'?: string }>;
      const childOnClick = child.props.onClick;

      return React.cloneElement(child, {
        ...props,
        'data-slot': child.props['data-slot'] ?? 'sidebar-trigger',
        'data-state': activeOpen ? 'open' : 'closed',
        'aria-expanded': activeOpen,
        'aria-label': child.props['aria-label'] ?? props['aria-label'] ?? defaultAriaLabel,
        className: cn(child.props.className, className),
        onClick: (e: React.MouseEvent<HTMLElement>) => {
          childOnClick?.(e);
          onClick?.(e as React.MouseEvent<HTMLButtonElement>);
          if (!e.defaultPrevented) {
            toggle();
          }
        },
      });
    }

    return (
      <IconButton
        ref={ref}
        data-slot="sidebar-trigger"
        data-state={activeOpen ? 'open' : 'closed'}
        variant="ghost"
        size={size}
        aria-label={props['aria-label'] ?? defaultAriaLabel}
        aria-expanded={activeOpen}
        icon={icon ?? <FiMenu size={size === 'sm' ? 18 : 20} />}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) {
            toggle();
          }
        }}
        className={cn('text-muted-foreground hover:text-foreground cursor-pointer', className)}
        {...props}
      />
    );
  }
);
SidebarTrigger.displayName = 'SidebarTrigger';

export interface SidebarContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function SidebarContent({ children, className, ...props }: SidebarContentProps) {
  return (
    <div className={cn('flex-1 overflow-y-auto overflow-x-hidden min-h-0 flex flex-col gap-1 py-3', className)} {...props}>
      {children}
    </div>
  );
}

export function SidebarHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  const { isOpen, isMobile, setOpenMobile } = useSidebar();

  if (isMobile) {
    return (
      <div
        data-slot="sidebar-header"
        className={cn('min-h-16 py-2 flex items-center shrink-0 border-b border-border overflow-x-hidden px-4 justify-between', className)}
      >
        <div className="flex items-center min-w-0 flex-1">
          {children}
        </div>
        <IconButton
          variant="ghost"
          size="sm"
          icon={<FiX size={18} />}
          aria-label="Close navigation"
          onClick={() => setOpenMobile(false)}
          className="text-muted-foreground hover:text-foreground cursor-pointer shrink-0 ml-2"
        />
      </div>
    );
  }

  return (
    <motion.div
      data-slot="sidebar-header"
      initial={false}
      animate={{
        paddingLeft: isOpen ? 16 : 0,
        paddingRight: isOpen ? 16 : 0,
        justifyContent: isOpen ? 'flex-start' : 'center'
      }}
      className={cn('min-h-16 py-2 flex items-center shrink-0 border-b border-border overflow-x-hidden', className)}
    >
      <div className={cn('flex items-center min-w-0', isOpen ? 'flex-1' : 'justify-center w-full')}>
        {children}
      </div>
    </motion.div>
  );
}

export function SidebarHeaderOpen({ children }: { children: React.ReactNode }) {
  const { isOpen, isMobile } = useSidebar();
  const show = isMobile ? true : isOpen;
  if (!show) return null;
  return <>{children}</>;
}

export function SidebarHeaderClose({ children }: { children: React.ReactNode }) {
  const { isOpen, isMobile } = useSidebar();
  const show = isMobile ? false : !isOpen;
  if (!show) return null;
  return <>{children}</>;
}

export function SidebarFooter({ children, className }: { children: React.ReactNode; className?: string }) {
  const { isOpen, isMobile } = useSidebar();
  const effectiveOpen = isMobile ? true : isOpen;

  return (
    <motion.div
      initial={false}
      animate={{
        paddingTop: 12,
        paddingLeft: 16,
        paddingRight: 16,
        paddingBottom: effectiveOpen ? 16 : 12,
        alignItems: effectiveOpen ? 'stretch' : 'center'
      }}
      className={cn('mt-auto shrink-0 border-t border-border flex flex-col', className)}
    >
      {children}
    </motion.div>
  );
}

export function SidebarFooterOpen({ children }: { children: React.ReactNode }) {
  const { isOpen, isMobile } = useSidebar();
  const show = isMobile ? true : isOpen;
  if (!show) return null;
  return <>{children}</>;
}

export function SidebarFooterClose({ children }: { children: React.ReactNode }) {
  const { isOpen, isMobile } = useSidebar();
  const show = isMobile ? false : !isOpen;
  if (!show) return null;
  return <>{children}</>;
}

export interface SidebarSectionProps {
  title?: string;
  badge?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** @default false */
  collapsible?: boolean;
  /** @default true */
  defaultOpen?: boolean;
}

export function SidebarSection({
  title,
  badge,
  children,
  className,
  collapsible = false,
  defaultOpen = true
}: SidebarSectionProps) {
  const sidebarContext = React.useContext(SidebarContext);
  const isMobile = sidebarContext?.isMobile ?? false;
  const isOpen = sidebarContext ? (isMobile ? true : sidebarContext.isOpen) : true;
  const [isSectionOpen, setIsSectionOpen] = React.useState(defaultOpen);

  return (
    <div className={cn('text-foreground mt-4 first:mt-2 mb-1', className)}>
      {title && isOpen && (
        <div className="overflow-hidden">
          {collapsible ? (
            <button
              type="button"
              aria-expanded={isSectionOpen}
              onClick={() => setIsSectionOpen(!isSectionOpen)}
              className="w-[calc(100%-1rem)] mx-2 flex items-center justify-between py-1 px-2.5 transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring hover:bg-secondary/60 dark:hover:bg-muted/50 cursor-pointer rounded-lg"
            >
              <span className="text-[11px] font-semibold text-muted-foreground/80 uppercase tracking-wider truncate px-3 py-1">
                {title}
              </span>

              <div className="px-2 flex items-center gap-2">
                {badge && (
                  <div className="shrink-0">
                    {badge}
                  </div>
                )}
                <motion.div
                  animate={{ rotate: isSectionOpen ? 0 : -90 }}
                  className="text-muted-foreground transition-colors"
                >
                  <FiChevronDown size={14} aria-hidden="true" />
                </motion.div>
              </div>
            </button>
          ) : (
            <div className="w-[calc(100%-1rem)] mx-2 flex items-center justify-between py-1 px-2.5">
              <h4 className="text-[11px] font-semibold text-muted-foreground/80 uppercase tracking-wider truncate px-3 py-1">
                {title}
              </h4>
              {badge && (
                <div className="px-2 shrink-0">
                  {badge}
                </div>
              )}
            </div>
          )}
        </div>
      )}
      <AnimatePresence initial={false}>
        {(isSectionOpen || !isOpen) && (
          <motion.div
            initial={collapsible ? { height: 0, opacity: 0 } : false}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="space-y-0.5 overflow-hidden py-0.5"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export interface SidebarSubItemConfig {
  label: React.ReactNode;
  href?: string;
  target?: string;
  active?: boolean;
  onClick?: () => void;
  badgeSlot?: React.ReactNode;
  className?: string;
}

export interface SidebarSubItemProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children: React.ReactNode;
  active?: boolean;
  href?: string;
  target?: string;
  badgeSlot?: React.ReactNode;
  className?: string;
}

export function SidebarSubItem({
  children,
  active,
  href,
  target,
  badgeSlot,
  className,
  onClick,
  ...props
}: SidebarSubItemProps) {
  const sidebarContext = React.useContext(SidebarContext);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    if (sidebarContext?.isMobile) {
      sidebarContext.setOpenMobile(false);
    }
    if (onClick) {
      (onClick as React.MouseEventHandler<HTMLAnchorElement | HTMLButtonElement>)(e);
    }
  };

  const sharedClasses = cn(
    'relative flex items-center justify-between w-full text-left py-1 px-2 text-[13px] rounded-lg transition-colors duration-150 outline-none cursor-pointer focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
    active
      ? 'text-foreground font-medium bg-secondary/80 dark:bg-muted/60'
      : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50 dark:hover:bg-muted/40',
    className
  );

  const content = (
    <>
      <span className="truncate flex-1" title={typeof children === 'string' ? children : undefined}>
        {children}
      </span>
      {badgeSlot && (
        <span className="ml-auto shrink-0">
          {badgeSlot}
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        target={target}
        aria-current={active ? 'page' : undefined}
        className={sharedClasses}
        onClick={handleClick as unknown as React.MouseEventHandler<HTMLAnchorElement>}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      className={sharedClasses}
      onClick={handleClick as unknown as React.MouseEventHandler<HTMLButtonElement>}
      {...props}
    >
      {content}
    </button>
  );
}

export function SidebarSubList({ children, className }: { children: React.ReactNode; className?: string }) {
  const sidebarContext = React.useContext(SidebarContext);
  const isOpen = sidebarContext ? (sidebarContext.isMobile ? true : sidebarContext.isOpen) : true;
  if (!isOpen) return null;

  return (
    <div className={cn('ml-5 pl-3.5 border-l border-border/80 my-0.5 space-y-0.5 flex flex-col', className)}>
      {children}
    </div>
  );
}

export interface SidebarItemProps extends Omit<HTMLMotionProps<'button'>, 'children' | 'onDrag' | 'onDragStart' | 'onDragEnd'> {
  icon?: React.ReactNode;
  active?: boolean;
  children: React.ReactNode;
  badgeSlot?: React.ReactNode;
  href?: string;
  target?: string;
  /** Render the child element (e.g. a router Link) instead of a native button/anchor. @default false */
  asChild?: boolean;
  /** @default false */
  collapsible?: boolean;
  /** @default false */
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  subItems?: SidebarSubItemConfig[];
}

export function SidebarItem({
  icon,
  active,
  children,
  badgeSlot,
  className,
  href,
  target,
  asChild = false,
  collapsible = false,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  subItems,
  onClick,
  ...props
}: SidebarItemProps) {
  const sidebarContext = React.useContext(SidebarContext);
  const isMobile = sidebarContext?.isMobile ?? false;
  const isOpen = sidebarContext?.isOpen ?? true;
  const effectiveOpen = isMobile ? true : isOpen;

  const hasSubItems = Boolean((subItems && subItems.length > 0) || collapsible);

  const [isSubOpen, setIsSubOpen] = React.useState(defaultOpen);
  const isExpanded = controlledOpen !== undefined ? controlledOpen : isSubOpen;

  const handleToggleSub = (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    if (hasSubItems) {
      const next = !isExpanded;
      if (controlledOpen === undefined) {
        setIsSubOpen(next);
      }
      onOpenChange?.(next);
    } else if (isMobile && sidebarContext) {
      sidebarContext.setOpenMobile(false);
    }
    if (onClick) {
      (onClick as React.MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>)(e);
    }
  };

  const sharedClasses = cn(
    'relative flex items-center py-1.5 text-[13px] font-medium outline-none isolate transition-colors duration-150 rounded-lg cursor-pointer focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
    active
      ? 'text-foreground bg-secondary/80 dark:bg-muted/70 font-medium'
      : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50 dark:hover:bg-muted/50',
    effectiveOpen
      ? 'mx-2 w-[calc(100%-1rem)] px-2.5 gap-2.5 text-left'
      : 'mx-auto size-9 shrink-0 p-0 rounded-full gap-0 justify-center text-center',
    className
  );

  let asChildElement: React.ReactElement | null = null;
  let asChildProps: {
    className?: string;
    children?: React.ReactNode;
    onClick?: React.MouseEventHandler<HTMLElement>;
    'aria-current'?: React.AriaAttributes['aria-current'];
  } | null = null;

  if (asChild && !hasSubItems) {
    const onlyChild = React.Children.only(children);
    if (!React.isValidElement(onlyChild)) {
      throw new Error('SidebarItem with asChild must have a single React element as its child.');
    }
    asChildElement = onlyChild;
    asChildProps = onlyChild.props as {
      className?: string;
      children?: React.ReactNode;
      onClick?: React.MouseEventHandler<HTMLElement>;
      'aria-current'?: React.AriaAttributes['aria-current'];
    };
  }

  const labelContent = asChildProps ? asChildProps.children : children;

  const content = (
    <>
      {icon && (
        <span
          data-slot="sidebar-item-icon"
          className="shrink-0 relative flex items-center justify-center text-current [&>svg]:size-[18px]"
        >
          {icon}
        </span>
      )}
      {!effectiveOpen && (
        <span className="sr-only">{labelContent}</span>
      )}
      <motion.span
        initial={false}
        animate={{
          opacity: effectiveOpen ? 1 : 0,
          width: effectiveOpen ? 'auto' : 0
        }}
        transition={{ duration: 0.2 }}
        title={typeof labelContent === 'string' ? labelContent : undefined}
        className={cn(
          'text-left truncate whitespace-nowrap',
          effectiveOpen ? 'flex-1 min-w-0' : 'invisible w-0 min-w-0 overflow-hidden'
        )}
      >
        {labelContent}
      </motion.span>

      {effectiveOpen && badgeSlot && (
        <div className="ml-auto shrink-0 pointer-events-none origin-right">
          {badgeSlot}
        </div>
      )}

      {effectiveOpen && hasSubItems && (
        <motion.span
          animate={{ rotate: isExpanded ? 0 : -90 }}
          transition={{ duration: 0.2 }}
          className="ml-auto shrink-0 text-muted-foreground flex items-center justify-center"
        >
          <FiChevronDown size={15} />
        </motion.span>
      )}
    </>
  );

  let itemElement: React.ReactElement;
  if (asChildElement && asChildProps) {
    const childOnClick = asChildProps.onClick;
    const handleAsChildClick: React.MouseEventHandler<HTMLElement> = (e) => {
      handleToggleSub(e as React.MouseEvent<HTMLAnchorElement>);
      childOnClick?.(e);
    };
    itemElement = React.cloneElement(
      asChildElement,
      {
        ...props,
        'aria-current': asChildProps['aria-current'] ?? (active ? 'page' : undefined),
        className: cn(sharedClasses, asChildProps.className),
        onClick: handleAsChildClick,
        children: content,
      } as React.Attributes & Record<string, unknown>
    );
  } else if (href && !hasSubItems) {
    itemElement = (
      <motion.a
        href={href}
        target={target}
        aria-current={active ? 'page' : undefined}
        className={sharedClasses}
        onClick={handleToggleSub as unknown as React.MouseEventHandler<HTMLAnchorElement>}
        {...props as HTMLMotionProps<'a'>}
      >
        {content}
      </motion.a>
    );
  } else {
    itemElement = (
      <motion.button
        type="button"
        aria-current={active ? 'page' : undefined}
        aria-expanded={hasSubItems ? isExpanded : undefined}
        className={sharedClasses}
        onClick={handleToggleSub as unknown as React.MouseEventHandler<HTMLButtonElement>}
        {...props as HTMLMotionProps<'button'>}
      >
        {content}
      </motion.button>
    );
  }

  if (!effectiveOpen) {
    return (
      <Tooltip className="block w-full">
        <TooltipTrigger asChild>
          {itemElement}
        </TooltipTrigger>
        <TooltipContent side="right" sideOffset={12}>
          {labelContent}
        </TooltipContent>
      </Tooltip>
    );
  }

  if (hasSubItems && subItems && subItems.length > 0) {
    return (
      <div className="w-full">
        {itemElement}
        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <SidebarSubList>
                {subItems.map((sub, idx) => (
                  <SidebarSubItem
                    key={idx}
                    active={sub.active}
                    href={sub.href}
                    target={sub.target}
                    onClick={sub.onClick}
                    badgeSlot={sub.badgeSlot}
                    className={sub.className}
                  >
                    {sub.label}
                  </SidebarSubItem>
                ))}
              </SidebarSubList>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return itemElement;
}
