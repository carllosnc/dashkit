import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FiArrowRight, FiArrowLeft, FiLogIn, FiSettings, FiLayers, FiCreditCard, FiTrendingUp, FiServer, FiCpu, FiLayout } from 'react-icons/fi';
import { Divider } from '../../dashkit/Divider/Divider';
import { Header } from '../../partials/Header';
import { Footer } from '../../partials/Footer';

const examples = [
  {
    title: 'SaaS Analytics (Dashboard Design Skill)',
    description: 'Reference multi-view SaaS dashboard built strictly with the official dashkit-dashboard-design skill: 3-Layer Overview, BarList drill-downs, tabbed breakdowns, Realtime logs, EmptyState onboarding, and isolated Danger Zone.',
    href: '/examples/saas-analytics',
    icon: <FiLayout size={20} />,
    color: 'text-ds-500',
    bg: 'bg-ds-50 dark:bg-ds-900',
  },
  {
    title: 'AI & Model Gateway',
    description: 'An enterprise LLM inference gateway console featuring streaming token telemetry, model fallback pipelines, and guardrail monitoring.',
    href: '/examples/ai-gateway',
    icon: <FiCpu size={20} />,
    color: 'text-ds-500',
    bg: 'bg-ds-50 dark:bg-ds-900',
  },
  {
    title: 'Cloud & DevOps Console',
    description: 'A cloud infrastructure dashboard featuring a collapsible Sidebar, real-time deployments table, edge request analytics, and cluster metrics.',
    href: '/examples/devops',
    icon: <FiServer size={20} />,
    color: 'text-ds-500',
    bg: 'bg-ds-50 dark:bg-ds-900',
  },
  {
    title: 'Analytics Dashboard',
    description: 'A comprehensive SaaS analytics dashboard with KPI stats cards, revenue charts, plan distribution, and transaction records.',
    href: '/examples/analytics',
    icon: <FiTrendingUp size={20} />,
    color: 'text-ds-500',
    bg: 'bg-ds-50 dark:bg-ds-900',
  },
  {
    title: 'Login Page',
    description: 'A premium split-screen login page with social authentication, brand positioning, and responsive design.',
    href: '/examples/login',
    icon: <FiLogIn size={20} />,
    color: 'text-ds-500',
    bg: 'bg-ds-50 dark:bg-ds-900',
  },
  {
    title: 'Complex Settings Form',
    description: 'A comprehensive user profile and settings form featuring multi-column layouts, various input types, and section-based organization.',
    href: '/examples/complex-form',
    icon: <FiSettings size={20} />,
    color: 'text-ds-500',
    bg: 'bg-ds-50 dark:bg-ds-900',
  },
  {
    title: 'Secure Payment Page',
    description: 'A modern checkout interface featuring multi-method payment selection (Credit Card & Crypto), billing forms, and order summary.',
    href: '/examples/payment',
    icon: <FiCreditCard size={20} />,
    color: 'text-ds-500',
    bg: 'bg-ds-50 dark:bg-ds-900',
  },
  {
    title: 'All Components Showcase',
    description: 'A comprehensive display of every component in the Dashkit UI library, including variants, states, and interactive examples.',
    href: '/examples/all-components',
    icon: <FiLayers size={20} />,
    color: 'text-ds-500',
    bg: 'bg-ds-50 dark:bg-ds-900',
  }
];

export const ExamplesList = () => {
  return (
    <div className="min-h-screen ds-page font-sans flex flex-col">
      <Helmet>
        <title>Interface Examples | Dashkit UI</title>
        <meta name="description" content="Explore real-world layout patterns and advanced interface designs built entirely with Dashkit UI's modular component system." />
      </Helmet>
      <Header />

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-20">
        <header className="mb-10">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground mb-6">
            <FiArrowLeft size={16} />
            Back to Home
          </Link>
          <div className="flex flex-col gap-4">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Component Examples
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl leading-relaxed">
              Explore real-world layout patterns and advanced interface designs built entirely with Dashkit UI's modular component system.
            </p>
          </div>
        </header>

        <Divider />

        <div className="flex flex-col">
          {examples.map((example) => (
            <Link
              key={example.href}
              to={example.href}
              className="group flex flex-col md:flex-row md:items-center justify-between py-6 transition-all"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-4">
                  <div className="size-10 rounded-[var(--radius-md)] bg-muted text-muted-foreground flex items-center justify-center shrink-0 border border-border group-hover:text-primary transition-colors">
                    {example.icon}
                  </div>
                  <h3 className="text-xl font-bold text-foreground hover:underline">
                    {example.title}
                  </h3>
                </div>
                <p className="text-muted-foreground max-w-2xl leading-relaxed">
                  {example.description}
                </p>
              </div>
              <div className="flex items-center gap-4 mt-4 md:mt-0">
                <FiArrowRight className="size-6 text-muted-foreground/40 group-hover:text-foreground group-hover:translate-x-1 transition-all duration-200" />
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};


