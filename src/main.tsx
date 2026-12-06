import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { DocsLayout } from './layouts/DocsLayout.tsx'
import { ChartsLayout } from './layouts/ChartsLayout.tsx'
import { MdxWrapper } from './layouts/MdxWrapper.tsx'
import { ThemeProvider } from './partials/ThemeProvider'
import { ToastProvider } from './dashkit/Toast/Toast.tsx'
import { HelmetProvider } from 'react-helmet-async'
import { MotionConfig } from 'framer-motion'
import {
  AccordionDocs,
  AlertDocs,
  AlertDialogDocs,
  AllComponentsExample,
  AnalyticsDashboardExample,
  DevOpsDashboardExample,
  AiGatewayDashboardExample,
  AnimateNumberDocs,
  AreaChartDocs,
  AvatarDocs,
  BackdropDocs,
  BadgeDocs,
  BarChartDocs,
  BarListDocs,
  BentoGridDocs,
  BreadcrumbDocs,
  ButtonDocs,
  ButtonGroupDocs,
  CardDocs,
  ChartsDocs,
  CheckboxDocs,
  ChipDocs,
  CliDocs,
  AiDocs,
  CodeDocs,
  CodeBlockDocs,
  ColorPickerDocs,
  ComboboxDocs,
  ComplexFormExample,
  ComponentsDocs,
  CopyFieldDocs,
  CustomizationDocs,
  CircularProgressDocs,
  DatePickerDocs,
  DateRangePickerDocs,
  DateFieldDocs,
  DividerDocs,
  DockDocs,
  DrawerDocs,
  DropdownMenuDocs,
  EmptyStateDocs,
  ExamplesList,
  FloatActionMenuDocs,
  IconButtonDocs,
  ImageExpanderDocs,
  InputDocs,
  IntroductionDocs,
  LineChartDocs,
  ListTileDocs,
  LoginExample,
  ModalDocs,
  NavbarDocs,
  NavigationMenuDocs,
  NotFound,
  OtpInputDocs,
  PageHeaderDocs,
  PaginationDocs,
  PaymentPageExample,
  PieChartDocs,
  PopoverDocs,
  ProgressBarDocs,
  RadioDocs,
  RadioCardDocs,
  SaasAnalyticsExample,
  ScrollAreaDocs,
  SelectDocs,
  SidebarDocs,
  SkeletonDocs,
  SliderDocs,
  SpinnerDocs,
  StatsCardDocs,
  StepperDocs,
  SurfaceDocs,
  SwitchDocs,
  SystemLogsDocs,
  TableDocs,
  TabsDocs,
  TextareaDocs,
  ToastDocs,
  TooltipDocs,
} from './routes'

const routeFallback = (
  <div
    className="flex min-h-screen items-center justify-center"
    role="status"
    aria-live="polite"
  >
    <span className="text-sm text-muted-foreground">Loading…</span>
  </div>
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <HelmetProvider>
          <ToastProvider invert>
            <BrowserRouter>
              <Suspense fallback={routeFallback}>
                <Routes>
                  <Route path="/" element={<App />} />
                  <Route path="/docs" element={<DocsLayout />}>
                    <Route index element={<MdxWrapper Component={IntroductionDocs} />} />
                    <Route path="introduction" element={<MdxWrapper Component={IntroductionDocs} />} />
                    <Route path="components" element={<MdxWrapper Component={ComponentsDocs} />} />
                    <Route path="cli" element={<MdxWrapper Component={CliDocs} />} />
                    <Route path="ai" element={<MdxWrapper Component={AiDocs} />} />
                    <Route path="customization" element={<MdxWrapper Component={CustomizationDocs} />} />
                    <Route path="accordion" element={<MdxWrapper Component={AccordionDocs} />} />
                    <Route path="alert" element={<MdxWrapper Component={AlertDocs} />} />
                    <Route path="alert-dialog" element={<MdxWrapper Component={AlertDialogDocs} />} />
                    <Route path="animate-number" element={<MdxWrapper Component={AnimateNumberDocs} />} />
                    <Route path="circular-progress" element={<MdxWrapper Component={CircularProgressDocs} />} />
                    <Route path="badge" element={<MdxWrapper Component={BadgeDocs} />} />
                    <Route path="bar-list" element={<MdxWrapper Component={BarListDocs} />} />
                    <Route path="bento-grid" element={<MdxWrapper Component={BentoGridDocs} />} />
                    <Route path="breadcrumb" element={<MdxWrapper Component={BreadcrumbDocs} />} />
                    <Route path="backdrop" element={<MdxWrapper Component={BackdropDocs} />} />
                    <Route path="button" element={<MdxWrapper Component={ButtonDocs} />} />
                    <Route path="button-group" element={<MdxWrapper Component={ButtonGroupDocs} />} />
                    <Route path="card" element={<MdxWrapper Component={CardDocs} />} />
                    <Route path="checkbox" element={<MdxWrapper Component={CheckboxDocs} />} />
                    <Route path="chip" element={<MdxWrapper Component={ChipDocs} />} />
                    <Route path="code" element={<MdxWrapper Component={CodeDocs} />} />
                    <Route path="code-block" element={<MdxWrapper Component={CodeBlockDocs} />} />
                    <Route path="combobox" element={<MdxWrapper Component={ComboboxDocs} />} />
                    <Route path="copy-field" element={<MdxWrapper Component={CopyFieldDocs} />} />
                    <Route path="divider" element={<MdxWrapper Component={DividerDocs} />} />
                    <Route path="datepicker" element={<MdxWrapper Component={DatePickerDocs} />} />
                    <Route path="date-range-picker" element={<MdxWrapper Component={DateRangePickerDocs} />} />
                    <Route path="drawer" element={<MdxWrapper Component={DrawerDocs} />} />
                    <Route path="avatar" element={<MdxWrapper Component={AvatarDocs} />} />
                    <Route path="dropdown-menu" element={<MdxWrapper Component={DropdownMenuDocs} />} />
                    <Route path="empty-state" element={<MdxWrapper Component={EmptyStateDocs} />} />
                    <Route path="icon-button" element={<MdxWrapper Component={IconButtonDocs} />} />
                    <Route path="image-expander" element={<MdxWrapper Component={ImageExpanderDocs} />} />
                    <Route path="input" element={<MdxWrapper Component={InputDocs} />} />
                    <Route path="modal" element={<MdxWrapper Component={ModalDocs} />} />
                    <Route path="navbar" element={<MdxWrapper Component={NavbarDocs} />} />
                    <Route path="navigation-menu" element={<MdxWrapper Component={NavigationMenuDocs} />} />
                    <Route path="otp-input" element={<MdxWrapper Component={OtpInputDocs} />} />
                    <Route path="page-header" element={<MdxWrapper Component={PageHeaderDocs} />} />
                    <Route path="pagination" element={<MdxWrapper Component={PaginationDocs} />} />
                    <Route path="radio" element={<MdxWrapper Component={RadioDocs} />} />
                    <Route path="radio-card" element={<MdxWrapper Component={RadioCardDocs} />} />
                    <Route path="select" element={<MdxWrapper Component={SelectDocs} />} />
                    <Route path="skeleton" element={<MdxWrapper Component={SkeletonDocs} />} />
                    <Route path="spinner" element={<MdxWrapper Component={SpinnerDocs} />} />
                    <Route path="stats-card" element={<MdxWrapper Component={StatsCardDocs} />} />
                    <Route path="stepper" element={<MdxWrapper Component={StepperDocs} />} />
                    <Route path="table" element={<MdxWrapper Component={TableDocs} />} />
                    <Route path="progressbar" element={<MdxWrapper Component={ProgressBarDocs} />} />
                    <Route path="switch" element={<MdxWrapper Component={SwitchDocs} />} />
                    <Route path="slider" element={<MdxWrapper Component={SliderDocs} />} />
                    <Route path="surface" element={<MdxWrapper Component={SurfaceDocs} />} />
                    <Route path="sidebar" element={<MdxWrapper Component={SidebarDocs} />} />
                    <Route path="tabs" element={<MdxWrapper Component={TabsDocs} />} />
                    <Route path="textarea" element={<MdxWrapper Component={TextareaDocs} />} />
                    <Route path="popover" element={<MdxWrapper Component={PopoverDocs} />} />
                    <Route path="tooltip" element={<MdxWrapper Component={TooltipDocs} />} />
                    <Route path="dock" element={<MdxWrapper Component={DockDocs} />} />
                    <Route path="toast" element={<MdxWrapper Component={ToastDocs} />} />
                    <Route path="system-logs" element={<MdxWrapper Component={SystemLogsDocs} />} />
                    <Route path="float-action-menu" element={<MdxWrapper Component={FloatActionMenuDocs} />} />
                    <Route path="date-field" element={<MdxWrapper Component={DateFieldDocs} />} />
                    <Route path="color-picker" element={<MdxWrapper Component={ColorPickerDocs} />} />
                    <Route path="scroll-area" element={<MdxWrapper Component={ScrollAreaDocs} />} />
                    <Route path="list-tile" element={<MdxWrapper Component={ListTileDocs} />} />
                  </Route>

                  <Route path="/charts" element={<ChartsLayout />}>
                    <Route index element={<MdxWrapper Component={ChartsDocs} />} />
                    <Route path="area-chart" element={<MdxWrapper Component={AreaChartDocs} />} />
                    <Route path="bar-chart" element={<MdxWrapper Component={BarChartDocs} />} />
                    <Route path="line-chart" element={<MdxWrapper Component={LineChartDocs} />} />
                    <Route path="pie-chart" element={<MdxWrapper Component={PieChartDocs} />} />
                  </Route>

                  <Route path="/examples">
                    <Route index element={<ExamplesList />} />
                    <Route path="login" element={<LoginExample />} />
                    <Route path="complex-form" element={<ComplexFormExample />} />
                    <Route path="payment" element={<PaymentPageExample />} />
                    <Route path="analytics" element={<AnalyticsDashboardExample />} />
                    <Route path="devops" element={<DevOpsDashboardExample />} />
                    <Route path="ai-gateway" element={<AiGatewayDashboardExample />} />
                    <Route path="saas-analytics" element={<SaasAnalyticsExample />} />
                    <Route path="all-components" element={<AllComponentsExample />} />
                  </Route>
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </ToastProvider>
        </HelmetProvider>
      </ThemeProvider>
    </MotionConfig>
  </StrictMode>,
)
